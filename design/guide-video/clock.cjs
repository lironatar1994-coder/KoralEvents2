// The recording copy runs once per hour of the day: this moves its clock, nothing else.
const off = +process.env.SHIFT_MS || 0; const D = Date;
globalThis.Date = class Date extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } static UTC(...a) { return D.UTC(...a); } static parse(s) { return D.parse(s); } };
