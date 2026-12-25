// Invented numbers for trying the template: node examples/make-sample.mjs > ledger/sample.json
let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const activity = {}, S = ['a', 'b', 'c'], tot = {a: 0, b: 0, c: 0};
for (let i = 0; i < 300; i++) {
  const d = new Date(Date.UTC(2026, 1, 2) + i * 864e5), wd = d.getUTCDay(), v = {};
  S.forEach((s, k) => { const n = Math.floor(Math.max(0, Math.sin((i - k * 90) / 60)) * r() * (wd % 6 ? 9 : 2)); if (n) { v[s] = n; tot[s] += n; } });
  if (Object.keys(v).length) activity[d.toISOString().slice(0, 10)] = v;
}
const m = (value, label, extra = {}) => ({value, label, visibility: 'public', source: 'invented sample', ...extra});
const item = (id, title, date, extra = {}) => ({id, title, date, source: 'invented sample', visibility: 'public', ...extra});
console.log(JSON.stringify({
  source: 'sample', sample: true, period: {from: '2026-02-01', to: '2026-11-30'},
  series: [['a', 'checkout-api'], ['b', 'search-web'], ['c', 'design-kit']].map(([id, label]) => ({id, label, visibility: 'public'})),
  metrics: {
    commits: m(tot.a + tot.b + tot.c, 'commits'), 'a.commits': m(tot.a, 'commits'), prs: m(214, 'merged PRs'), reviews: m(97, 'PRs reviewed'), raw: m(tot.a + tot.b + tot.c + 410, 'commits'), dropped: m(410, 'merge commits'),
    p95: m(180, 'p95 checkout latency', {suffix: ' ms'}), p95_before: m(640, 'p95 checkout latency', {suffix: ' ms'}),
    revenue: m(12.4, 'doanh thu ký mới', {suffix: ' tỷ ₫', decimals: 1, visibility: 'internal'}), target: m(118, 'so với chỉ tiêu', {suffix: '%', visibility: 'internal'}), deals: m(46, 'hợp đồng ký mới', {visibility: 'internal'}),
    win: m(31, 'tỷ lệ thắng', {suffix: '%', visibility: 'internal'}), win_before: m(22, 'tỷ lệ thắng', {suffix: '%', visibility: 'internal'}),
    q1: m(1.8, 'Quý 1', {suffix: ' tỷ', decimals: 1, visibility: 'internal'}), q2: m(2.9, 'Quý 2', {suffix: ' tỷ', decimals: 1, visibility: 'internal'}), q3: m(3.3, 'Quý 3', {suffix: ' tỷ', decimals: 1, visibility: 'internal'}), q4: m(4.4, 'Quý 4', {suffix: ' tỷ', decimals: 1, visibility: 'internal'}),
    revenue_goal: m(10.5, 'doanh thu ký mới', {suffix: ' tỷ ₫', decimals: 1, visibility: 'internal'}), deals_goal: m(40, 'hợp đồng ký mới', {visibility: 'internal'}), win_goal: m(28, 'tỷ lệ thắng', {suffix: '%', visibility: 'internal'}),
    cycle: m(41, 'chu kỳ bán', {suffix: ' ngày', visibility: 'internal'}), cycle_goal: m(35, 'chu kỳ bán', {suffix: ' ngày', visibility: 'internal'}),
    overtime: m(37, 'lần "5 phút nữa em về"'), urgent: m(64, 'tin nhắn "gấp nha em"'), lunch: m(88, 'hộp cơm trước màn hình'),
    coffee: m(412, 'ly cà phê'), meetings: m(289, 'cuộc họp'), couldbe: m(140, 'họp đáng lẽ là email'),
  },
  activity: {commits: activity},
  trends: {revenue: {label: 'doanh thu luỹ kế', suffix: ' tỷ', decimals: 1, source: 'invented sample', visibility: 'internal',
    points: [0.5, 1.1, 1.8, 2.7, 3.6, 4.7, 5.6, 6.9, 8.0, 9.4, 10.8, 12.4].map((v, i) => [`2026-${String(i + 1).padStart(2, '0')}`, v]),
    target: Array.from({length: 12}, (_, i) => [`2026-${String(i + 1).padStart(2, '0')}`, +(0.875 * (i + 1)).toFixed(3)])}},
  items: [item('i1', 'New checkout service', '2026-03-10'), item('i2', 'Zero-downtime migration', '2026-05-21'), item('i3', 'Search ranking v2', '2026-08-04'), item('i4', 'Design kit in 6 apps', '2026-10-15'),
    ...[['t1', 'Sống sót qua deadline Tết', '2026-01-20'], ['t2', 'Học được cách nói "không"', '2026-03-12'], ['t3', 'Launch lúc 2 giờ sáng', '2026-05-08'], ['t4', 'Dạy 3 bạn mới, không ai nghỉ', '2026-07-15'], ['t5', 'Xoá một file, cứu cả team', '2026-09-22'], ['t6', 'Demo không lỗi (lần đầu)', '2026-11-18']].map((x) => item(...x)),
    item('s1', 'Mở ngành hàng mới', '2026-02-20', {visibility: 'internal'}), item('s2', 'Hợp đồng lớn nhất năm', '2026-06-11', {visibility: 'internal'}), item('s3', 'Kèm 3 bạn mới vào nghề', '2026-08-02', {visibility: 'internal'}), item('s4', 'Bộ kịch bản tư vấn chung', '2026-09-18', {visibility: 'internal'}),
    item('fb', 'Bạn ấy luôn gọi lại đúng hẹn, kể cả khi chưa có tin tốt.', '2026-09-30', {visibility: 'internal', who: 'Một khách hàng', consent: 'sample'})],
}, null, 1));
