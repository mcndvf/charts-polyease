// Read-only first-touch aggregates. Do not expose raw user/wallet/referrer values.
export async function collectGrowth(db, from, to, classification) {
  if (!(from instanceof Date) || !(to instanceof Date) || !Number.isFinite(+from) || !Number.isFinite(+to) || from >= to) throw new TypeError('Invalid growth window');
  const excludedWallets = classification.wallets.map(w => w.toLowerCase());
  const excludedUsers = classification.userIds;
  const wallets = await db.query(`
    with eligible as (
      select lower(a.wallet_address) as wallet, coalesce(u.channel, 'unknown') as channel,
             a.verified_at, a.id
      from trading_accounts a left join user_attribution u on u.user_id=a.user_id
      where a.relation='VERIFIED_OWNER' and a.removed_at is null
        and lower(a.wallet_address) <> all($3::text[]) and a.user_id <> all($4::uuid[])
    ), first_wallet as (
      select distinct on(wallet) wallet, channel, verified_at from eligible
      order by wallet, verified_at nulls last, id
    )
    select channel, count(*)::int as wallets,
      count(*) filter(where verified_at >= $1 and verified_at < $2)::int as newly_verified_wallets
    from first_wallet group by channel order by channel`, [from, to, excludedWallets, excludedUsers]);
  const signed = await db.query(`select channel, count(*)::int as users from user_attribution
    where created_at >= $1 and created_at < $2 and user_id <> all($3::uuid[])
    group by channel order by channel`, [from, to, excludedUsers]);
  // Counters have UTC day precision: include only complete days inside the window.
  const dayStart = new Date(from); dayStart.setUTCHours(0,0,0,0);
  if (+dayStart < +from) dayStart.setUTCDate(dayStart.getUTCDate()+1);
  const dayEnd = new Date(to); dayEnd.setUTCHours(0,0,0,0);
  const anonymous = await db.query(`select step, channel, sum(count)::text as count from growth_daily
    where day >= $1::date and day < $2::date group by step, channel order by step, channel`,
    [dayStart.toISOString(), dayEnd.toISOString()]);
  // Use equal-length completed UTC hours; omit the partial deployment hour.
  const hour = 3600000, hourEnd = new Date(Math.floor(+to/hour)*hour);
  const hourStart = new Date(+hourEnd-(+to-+from));
  const coverage = await db.query("select min(started_at) as started_at from growth_hourly_coverage");
  const started = coverage.rows[0]?.started_at;
  const observedStart = started == null ? null : new Date(Math.max(+hourStart,Math.ceil(+new Date(started)/hour)*hour));
  const covered = observedStart != null && +observedStart === +hourStart;
  const hourly = observedStart != null && +observedStart < +hourEnd ? await db.query(`select step,channel,sum(count)::text as count from growth_hourly
    where hour >= $1 and hour < $2 group by step,channel order by step,channel`,[observedStart,hourEnd]) : null;
  // Same first-touch browser-day counters; two complete UTC days independent of selected window.
  const midnight=new Date(to);midnight.setUTCHours(0,0,0,0);
  const dailyStart=new Date(+midnight-2*86400000);
  const dailyRows=started!=null?await db.query(`select (hour at time zone 'UTC')::date::text as date, channel, sum(count)::text as count from growth_hourly
    where hour >= $1 and hour < $2 and step='EXTERNAL_LANDING' group by 1,2 order by 1,2`,[dailyStart,midnight]):null;
  const dailyTraffic=[+dailyStart,+dailyStart+86400000].map(t=>({date:new Date(t).toISOString().slice(0,10),covered:started!=null&&+new Date(started)<=t,rows:dailyRows?.rows.filter(r=>r.date===new Date(t).toISOString().slice(0,10))??[]}));
  return {complete:true, from:from.toISOString(), to:to.toISOString(),
    dailyTraffic,attribution:'immutable_first_touch; shared_wallet_assigned_to_earliest_verified_account',
    verifiedWallets:wallets.rows, signedIn:signed.rows,
    anonymous:{from:dayStart.toISOString(), to:dayEnd.toISOString(),
      definition:'daily_browser_counters_not_users; may_include_anonymous_test_visits', rows:anonymous.rows},
    hourly:{from:hourStart.toISOString(),to:hourEnd.toISOString(),observedFrom:hourly?observedStart.toISOString():null,covered,definition:"browser_day_events_bucketed_by_hour; may_include_anonymous_test_visits",rows:hourly?.rows??null},
    limitations:['Historical social/web cannot be retrospectively split', 'No campaign ROI or anonymous-to-wallet conversion inference']};
}
