import test from 'node:test'
import assert from 'node:assert/strict'
import {autoGridView,gridMeasurable,scrollPaneWidth} from '../public/multilayout.mjs'

const three={columns:2,rows:2,small:false}
test('a hidden chart area keeps its previous view instead of looking crowded',()=>{
 assert.equal(gridMeasurable(0,0),false)
 assert.equal(autoGridView({...three,width:0,height:0,previous:'fit'}),'fit')
 assert.equal(autoGridView({...three,width:0,height:0,previous:'scroll'}),'scroll')
 assert.equal(autoGridView({...three,width:0,height:0,previous:'tabs'}),'fit')
})
test('visible areas choose the same view as before',()=>{
 assert.equal(autoGridView({...three,width:1208,height:879,previous:'scroll'}),'fit')
 assert.equal(autoGridView({...three,width:500,height:879,previous:'fit'}),'scroll')
 assert.equal(autoGridView({...three,width:1208,height:400,previous:'fit'}),'scroll')
 assert.equal(autoGridView({...three,small:true,width:390,height:600,previous:'fit'}),'tabs')
})
test('scroll panes never receive a width measured from a hidden area',()=>{
 assert.equal(scrollPaneWidth({width:0,columns:2,small:false}),null)
 assert.equal(scrollPaneWidth({width:0,columns:2,small:false,saved:640}),null)
 assert.equal(scrollPaneWidth({width:1000,columns:2,small:false}),491)
 assert.equal(scrollPaneWidth({width:1000,columns:2,small:false,saved:640}),640)
 assert.equal(scrollPaneWidth({width:390,columns:2,small:true}),376)
})
