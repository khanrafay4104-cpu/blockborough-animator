// The demo: five short shots. Copy this file to start your own film.
import {S, C, F, L, G, mkc, addSet, put, prop, walk, say, s, io, cl, run} from '../src/core.js';
import {street, dog} from '../src/sets.js';

// 1. Places
addSet('street', street(S).p);

// 2. Characters
mkc('pip', {skin: '#c98d5e', shirt: {t: 'hoodie', c: '#2fa38f'}, pants: {t: 'jeans', c: '#35507d'}, hair: 'messy', hc: '#2a1a12', s: .84});
mkc('ana', {skin: '#f6d3b0', shirt: {t: 'tee', c: '#e86f8f', c2: '#fff', short: 1}, pants: {t: 'jeans', c: '#5a7fb0'}, hair: 'long', hc: '#e2b04a', face: {lash: 1}});
mkc('leo', {skin: '#8a5636', shirt: {t: 'plaid', c: '#c8553d'}, pants: {t: 'jeans', c: '#2f4a75'}, hair: 'curly', hc: '#17110d'});

// 3. Props
const D = dog(G('dog'));
const wag = (t, speed = 16) => { D.t.rotation.z = Math.sin(t * speed) * .5; D.h.rotation.z = Math.sin(t * 2) * .12; };
const trot = (t, on = 1) => D.legs.forEach((l, i) => l.rotation.x = on * Math.sin(t * 12 + (i % 3 ? 0 : Math.PI)) * .6);

// 4. Shots: [start time, draw(seconds into shot, 0 to 1 through shot, time)]
// s(i) is when spoken line i starts, so the pictures follow the voice.
run([
  [0, (u, k, t) => { // Pip meets the dog
    put('pip', -1.6, 0, .9, {la: [-.5, 0, 0], ra: [-.5, 0, 0]}, {m: 'open', eye: 'happy'});
    prop('dog', 1.5, 0, .4, [0, -.9, 0]); wag(t); trot(t, 0);
    L([.2, 3.1, 12.5 - k * 1.2], [0, 2.5, 0], 48);
  }],
  [s(1), (u, k, t) => { // asking around
    walk(put('pip', -1.3, -6 + u * 3, 0, {}, {m: say(1, t)}), t);
    prop('dog', 1.3, 0, -6.4 + u * 3, [0, 0, 0]); wag(t); trot(t);
    L([.6, 3.4, 6 + u * 3], [0, 2.4, -6 + u * 3], 44);
  }],
  [s(2), (u, k, t) => { // two shrugs
    const a = io(u * 3) * .9;
    for (const [n, x] of [['ana', -1.75], ['leo', 1.75]]) put(n, x, 0, -x * .1, {la: [-a * .3, 0, -a * .35], ra: [-a * .3, 0, a * .35], h: [0, Math.sin(t * 7) * .25, 0]}, {m: 'flat', brow: .5});
    L([0, 3.6, 14 - k * .8], [0, 3, 0], 46);
  }],
  [s(3), (u, k, t) => { // the dog walks to Pip
    put('pip', 0, -3, 0, {h: [.2, 0, 0]}, {m: 'o', brow: .4});
    prop('dog', 1.6 - k * .2, 0, 3 - io(k) * 4.6, [0, Math.PI, 0]); wag(t); trot(t, 1 - cl(k * 2 - 1));
    L([2.2, 2.6, 7.5 - k * 1.5], [.5, 2.1, -3], 46);
  }],
  [s(4), (u, k, t) => { // friends
    put('pip', -.9, 0, .25, {ra: [-.9, 0, .2], h: [0, .2, -.08], y: Math.abs(Math.sin(t * 6)) * .15}, {m: 'open', eye: 'happy'});
    prop('dog', 1.2, 0, .3, [0, -.25, 0]); wag(t, 22); trot(t, 0);
    F.heart = cl(u * 2);
    L([.2, 3.1, 12 - k * .9], [.1, 2.9, 0], 46);
  }],
], new Set(['dog', 'nobody', 'pip']), 'street');
