// 由 tools/sync_campuses.js 生成。
window.evaluateFacility=(()=>{
const {hours:DATA,holidays}=window.CampusServices;
const LAST_ORDER_NOTICE = '最后点单时间请以餐厅公示为准';

/** 使用 UTC 算法转换 JST，避免手机系统时区改变日本设施的营业判断。 */
function clock(now) {
  const d = new Date((now == null ? Date.now() : Number(now)) + 9 * 3600000);
  return { iso: d.toISOString().slice(0, 10), day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes(),
    label: d.toISOString().slice(0, 16).replace('T', ' ') + ' 日本时间' };
}
/** 将公告 HH:mm（含24:00）转为当日分钟。 */
function minutes(value) { const a = value.split(':'); return Number(a[0]) * 60 + Number(a[1]); }
/** 按稳定 ID 匹配，不能用“最近的店”或模糊店名绑定不同分店。 */
function ids(type, id, campusId) {
  return DATA.entries.filter(e => (campusId == null || (e.campusId || 'ito') === campusId) &&
    (e[type === 'b' ? 'buildings' : 'facilities'] || []).indexOf(String(id)) >= 0).map(e => e.id);
}
/** 判定单项设施；返回当天时段、状态与适用性，不访问网络或修改数据。 */
function evaluate(entry, now) {
  const t = clock(now);
  let e = entry;
  // 回看旧日期时连同当期的时段、核对日和来源一起切换。
  while (e.previous && t.iso < e.from) e = e.previous;
  let slots = [], state = 'unknown', status = '使用时间请以现场公示为准', note = e.note || '';
  const expired = !!((e.until && t.iso > e.until) || (e.reviewAfter && t.iso > e.reviewAfter));
  const inRange = !expired && (!e.from || t.iso >= e.from);
  const special = e.exceptions && e.exceptions[t.iso];
  const isHoliday = holidays.indexOf(t.iso) >= 0;
  // 超过节假日表覆盖年份，不把未知祝日当作工作日。
  const calendarKnown = holidays.some(d => d.slice(0, 4) === t.iso.slice(0, 4));
  if (!inRange) {
    if (!expired) status = '暂无当日时间安排';
    else status = e.until && t.iso > e.until ? '原时间表已过期 · 请查看最新公告' : '已到复核期限 · 请查看最新公告';
  }
  else if (special && special.closed) { state = 'closed'; status = special.text; }
  else if ((e.annualClosed || []).indexOf(t.iso.slice(5)) >= 0) { state = 'closed'; status = '今日休息'; }
  else if (e.suspended) { state = 'closed'; status = '本期暂停营业'; }
  else {
    if (special && special.slots) slots = special.slots;
    else if (e.dates) slots = e.dates[t.iso];
    else if (e.schedule && calendarKnown && !(isHoliday && e.holidayUnknown)) {
      const key = isHoliday ? 'holiday' : (t.day === 0 ? 'sunday' : t.day === 6 ? 'saturday' :
        t.day === 5 && e.schedule.friday ? 'friday' : 'weekday');
      slots = e.schedule[key];
    } else slots = null;
    if (slots) {
      if (!slots.length) { state = 'closed'; status = '今日休息'; }
      else {
        const current = slots.find(s => t.min >= minutes(s.start) && t.min < minutes(s.close || s.end));
        const next = slots.find(s => t.min < minutes(s.start));
        if (current) {
          const cutoff = current.lastOrder || current.intake;
          if (cutoff && t.min >= minutes(cutoff)) {
            state = 'cutoff'; status = (current.intake ? '已结束受理' : '已停止点单') + ' · ' + (current.close || current.end) + (e.kind === 'clinic' ? '诊疗结束' : '闭店');
          } else if (e.requiresBooking) {
            state = 'notice'; status = '预约使用时段 · 至' + current.end + '，余位请查预约系统';
          } else if (e.restricted) {
            state = 'notice'; status = e.kind === 'appointment' ? '预约咨询时段 · 需预约' : '24小时空间 · 入馆有条件';
          } else {
            state = 'open';
            status = (e.kind === 'food' ? (current.lastOrder ? '可点餐' : '供餐时段') : e.kind === 'clinic' ? '受理时段' : e.kind === 'library' ? '开放时段' : '营业／服务时段') +
              ' · ' + (cutoff ? cutoff + (current.intake ? '受理截止' : '最后点单') : current.end + '结束');
          }
        } else if (next && e.uncertainStart && t.min < minutes(slots[0].start)) {
          status = t.min >= minutes(e.uncertainStart) ? '开门时间待确认 · ' + slots[0].start + '起两份公示一致' :
            '尚未开始 · 开门时间有两种公示，请向店铺确认';
          if (t.min < minutes(e.uncertainStart)) state = 'break';
        } else if (next) { state = 'break'; status = (t.min < minutes(slots[0].start) ? '尚未开始' : '时段间休息') + ' · ' + next.start + '开始'; }
        else if (e.closeUnconfirmed) { status = '已停止点单 · 闭店时间请向店铺确认'; }
        else { state = 'closed'; status = '今日服务已结束'; }
      }
    }
  }
  if (inRange && special && special.text) note = special.text;
  (e.notices || []).forEach(n => { if (t.iso >= n.from && t.iso <= n.until) note += (note ? '\n' : '') + n.text; });
  const lines = (slots || []).map((s, i) => ({ key: String(i), time: s.start + '–' + s.end,
    cutoff: e.kind === 'food' ? (s.lastOrder ? '最后点单 ' + s.lastOrder : LAST_ORDER_NOTICE) : (s.intake ? '受理截止 ' + s.intake : ''),
    close: s.close ? '闭店 ' + s.close : '' }));
  // 当天没有时段时，未知餐厅仍使用用户指定的提示；停业店不显示无意义的点单提示。
  const missingOrder = !e.schedule || Object.keys(e.schedule).some(k => e.schedule[k].some(s => !s.lastOrder));
  const fallback = e.kind === 'food' && !lines.length && !e.suspended && missingOrder ? LAST_ORDER_NOTICE : '';
  // 休息日仍能查到周表；失效公告明确标为历史，不能误读为今日时间。
  const labels = e.schedule && e.schedule.friday ? { weekday: '周一至周四', friday: '周五' } : { weekday: '周一至周五' };
  Object.assign(labels, { saturday: '周六', sunday: '周日', holiday: '日本祝日' });
  const regularText = e.schedule ? (expired ? '历史安排（不用于今日判断）\n' : '公示周表\n') + Object.keys(labels).map(k => {
    const text = (e.schedule[k] || []).map(s => s.start + '–' + s.end +
      (s.lastOrder ? '（最后点单' + s.lastOrder + '）' : '') + (s.intake ? '（受理截止' + s.intake + '）' : '')).join(' / ');
    return labels[k] + '：' + ((k === 'holiday' && e.holidayUnknown) || !e.schedule[k] ? '请确认当日安排' : text || '休息');
  }).join('\n') : '';
  const sources = e.sources.map(key => Object.assign({ key }, DATA.sources[key]));
  if (inRange && special && special.source) sources.unshift({ key: special.source, ...DATA.sources[special.source] });
  if (expired) {
    const calendar = sources.find(source => source.currentUrl);
    if (calendar) sources.unshift({ key: calendar.key + '-current', name: '查看最新开馆日历', url: calendar.currentUrl });
    if (note) note = '原公示说明：' + note;
  }
  return { id: e.id, name: e.name, state, status, lines, fallback, note, expired,
    regularText, period: e.period, checked: e.checked, sources };
}
/** 聚合一栋楼的服务；不能用一个店的状态代表整栋楼。 */
function describe(entryIds, now) {
  const rows = entryIds.map(id => DATA.entries.find(e => e.id === id)).filter(Boolean).map(e => evaluate(e, now));
  if (!rows.length) return null;
  return { rows, hasWeekSchedule: rows.some(row => !!row.regularText), clock: clock(now).label, summary: rows.length === 1 ? rows[0].status : '楼内 ' + rows.length + ' 项设施 · 分别查看时间',
    state: rows.length === 1 ? rows[0].state : 'notice' };
}

return evaluate;
})();
