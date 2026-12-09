import test from 'node:test';
import assert from 'node:assert/strict';
import {Tutorial} from '../src/tutorial.js';
test('tutorial tracks actual travel, accepts early actions, and finishes all lessons',()=>{
 const t=new Tutorial();t.sample({x:0,y:0});t.sample({x:0,y:0});assert.equal(t.current.id,'move');
 t.action('skill');t.action('unknown');t.sample({x:60,y:0});t.sample({x:60,y:60});assert.equal(t.current.id,'dash');
 t.action('dash');assert.equal(t.current.id,'map');t.action('map');assert.equal(t.current,null);
});
test('skipping hides guide; restarting begins with independent state',()=>{
 const a=new Tutorial();a.action('dash');a.skip();assert.equal(a.current,null);
 const b=new Tutorial();assert.equal(b.current.id,'move');assert.equal(b.completed.size,0);
});
