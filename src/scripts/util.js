// Shared by every script module.
export var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export var saver = navigator.connection && navigator.connection.saveData;
export function play(v) { var p = v.play(); if (p && p.catch) p.catch(function(){}); }
