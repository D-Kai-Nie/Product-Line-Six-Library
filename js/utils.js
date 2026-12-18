/* =========================================================
   utils.js — DOM 小工具、格式化、匹配算法、查询引擎
   ========================================================= */

(function (global) {
  'use strict';

  const DEMO_TODAY = '2026-12-08';
  let sequence = 0;

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function normalize(value) {
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  function isBlank(value) {
    return value == null || String(value).trim() === '';
  }

  function formatDateTime(value) {
    if (!value) return '未记录';
    const text = String(value);
    if (text.length >= 16 && text.charAt(10) === 'T') {
      return text.slice(0, 10) + ' ' + text.slice(11, 16);
    }
    return text;
  }

  function formatDate(value) {
    if (!value) return '—';
    return String(value).slice(0, 10);
  }

  function formatNumber(value, precision) {
    if (value == null || value === '' || !isFinite(Number(value))) return '—';
    const digits = precision == null ? 2 : precision;
    return Number(value).toLocaleString('zh-CN', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function formatFileSize(bytes) {
    const n = Number(bytes);
    if (!isFinite(n) || n <= 0) return '—';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function maskPhone(value) {
    const text = String(value == null ? '' : value).trim();
    if (!text) return '—';
    if (/^\d{11}$/.test(text)) {
      return text.slice(0, 3) + '****' + text.slice(-4);
    }
    if (text.length > 6) {
      return text.slice(0, 3) + '****' + text.slice(-2);
    }
    return '****';
  }

  function valueToText(value) {
    if (value == null || value === '') return '';
    if (Array.isArray(value)) return value.join('、');
    return String(value);
  }

  function fieldText(record, field) {
    const raw = record.fields ? record.fields[field.code] : null;
    if (field.maskRule === 'hidden') {
      return { text: '已隐藏', masked: false, hidden: true, raw: raw };
    }
    if (field.maskRule === 'phone') {
      return { text: maskPhone(raw), masked: true, hidden: false, raw: raw };
    }
    let text = valueToText(raw);
    if (field.type === 'decimal') {
      text = formatNumber(raw, field.precision == null ? 2 : field.precision);
    } else if (field.type === 'integer' && raw != null && raw !== '') {
      text = Number(raw).toLocaleString('zh-CN');
    }
    return { text: text, masked: false, hidden: false, raw: raw };
  }

  function highlight(value, keyword, enabled) {
    const escaped = escapeHtml(value);
    if (!enabled || !keyword) return escaped;
    const terms = String(keyword).trim().split(/\s+/).filter(Boolean)
      .sort(function (a, b) { return b.length - a.length; });
    if (!terms.length) return escaped;
    const pattern = terms.map(escapeRegExp).join('|');
    if (!pattern) return escaped;
    return escaped.replace(new RegExp('(' + pattern + ')', 'gi'), '<mark>$1</mark>');
  }

  function matchValue(value, term, exact) {
    const v = normalize(value);
    const q = normalize(term);
    if (!q) return 0;
    if (v === q) return 100;
    if (exact) return 0;
    if (v.indexOf(q) === 0) return 75;
    if (v.indexOf(q) > -1) return 50;
    const chars = Array.from(new Set(q.replace(/\s+/g, '')));
    if (chars.length && chars.every(function (ch) { return v.indexOf(ch) > -1; })) {
      return 25;
    }
    return 0;
  }

  function matchLevel(score) {
    if (score >= 100) return { key: 'exact', label: '完全匹配' };
    if (score >= 75) return { key: 'prefix', label: '前缀匹配' };
    if (score >= 50) return { key: 'substring', label: '包含匹配' };
    if (score >= 25) return { key: 'single', label: '单字匹配' };
    return { key: 'none', label: '未匹配' };
  }

  function isSearchableField(field) {
    return !!field && field.maskRule !== 'phone' && field.maskRule !== 'hidden';
  }

  function primaryField(schema) {
    const preferred = ['projectName', 'subject', 'expertName', 'costItemCategory'];
    for (let i = 0; i < preferred.length; i += 1) {
      const found = schema.find(function (field) { return field.code === preferred[i]; });
      if (found) return found;
    }
    return schema.find(function (field) { return field.listVisible; }) || schema[0];
  }

  function keywordValues(record, schema) {
    const values = [];
    const push = function (value) {
      if (value == null || value === '') return;
      const text = String(value);
      if (text.trim()) values.push(text);
    };
    schema.forEach(function (field) {
      if (!isSearchableField(field)) return;
      const raw = record.fields ? record.fields[field.code] : null;
      if (raw == null || raw === '') return;
      if (Array.isArray(raw)) {
        raw.forEach(function (item) { push(item); });
        push(raw.join('、'));
      } else {
        push(raw);
        const info = fieldText(record, field);
        if (info.text && !info.hidden && !info.masked && info.text !== '—') push(info.text);
      }
    });
    return values;
  }

  function matchRecord(record, schema, keyword, exact) {
    const terms = String(keyword || '').trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return { score: null, level: null, exact: !!exact };
    const values = keywordValues(record, schema);
    if (!values.length) return null;
    let lowest = 101;
    for (let i = 0; i < terms.length; i += 1) {
      let best = 0;
      for (let j = 0; j < values.length; j += 1) {
        const score = matchValue(values[j], terms[i], exact);
        if (score > best) best = score;
        if (best === 100) break;
      }
      if (!best) return null;
      if (best < lowest) lowest = best;
    }
    const level = matchLevel(lowest);
    return { score: lowest, level: level, exact: !!exact };
  }

  function recordPassesFilters(record, filters, schema) {
    if (!filters || !filters.length) return true;
    return filters.every(function (filter) {
      const def = schema.find(function (field) { return field.code === filter.fieldCode; });
      if (!def) return true;
      const raw = record.fields ? record.fields[filter.fieldCode] : null;
      const op = filter.op;
      if (op === 'contains') {
        const q = normalize(filter.value);
        if (!q) return true;
        const candidates = Array.isArray(raw) ? raw : [raw];
        return candidates.some(function (item) { return normalize(item).indexOf(q) > -1; });
      }
      if (op === 'in') {
        const list = Array.isArray(filter.value) ? filter.value : [filter.value];
        if (!list.length) return true;
        if (Array.isArray(raw)) {
          return raw.some(function (item) { return list.indexOf(item) > -1; });
        }
        return list.indexOf(raw) > -1;
      }
      if (op === 'equals') {
        if (def.type === 'boolean') {
          return String(raw) === String(filter.value);
        }
        if ((def.type === 'integer' || def.type === 'decimal') && raw != null && raw !== '' && filter.value != null && filter.value !== '') {
          const left = Number(raw);
          const right = Number(filter.value);
          if (isFinite(left) && isFinite(right)) return left === right;
        }
        return normalize(raw) === normalize(filter.value);
      }
      if (op === 'between' || op === 'gte' || op === 'lte') {
        if (raw == null || raw === '') return false;
        const isDate = def.type === 'date';
        const value = isDate ? String(raw) : Number(raw);
        if (!isDate && !isFinite(value)) return false;
        const bounds = op === 'between' ? (Array.isArray(filter.value) ? filter.value : []) : [filter.value];
        if (op === 'gte') bounds[1] = null;
        if (op === 'lte') { bounds[1] = bounds[0]; bounds[0] = null; }
        const min = bounds[0] == null || bounds[0] === '' ? null : (isDate ? String(bounds[0]) : Number(bounds[0]));
        const max = bounds[1] == null || bounds[1] === '' ? null : (isDate ? String(bounds[1]) : Number(bounds[1]));
        if (min != null && value < min) return false;
        if (max != null && value > max) return false;
        return true;
      }
      return true;
    });
  }

  function compareValues(a, b, dir) {
    let result;
    if (typeof a === 'number' && typeof b === 'number') {
      result = a - b;
    } else {
      result = String(a == null ? '' : a).localeCompare(String(b == null ? '' : b), 'zh-CN');
    }
    return dir === 'asc' ? result : -result;
  }

  function getSortValue(record, fieldCode, schema) {
    if (fieldCode === 'updatedAt') return record.updatedAt || '';
    if (fieldCode === 'createdAt') return record.createdAt || '';
    const def = schema.find(function (field) { return field.code === fieldCode; });
    const raw = record.fields ? record.fields[fieldCode] : null;
    if (def && (def.type === 'decimal' || def.type === 'integer')) {
      const n = Number(raw);
      return isFinite(n) ? n : -Infinity;
    }
    return raw == null ? '' : String(raw);
  }

  /**
   * 对当前数据集记录执行查询。
   * @returns {{rows:Array,total:number,page:number,pageSize:number,relevanceMode:boolean,weakHint:boolean,highRatio:number}}
   */
  function queryRecords(records, schema, options) {
    const opts = options || {};
    const keyword = String(opts.keyword || '').trim();
    const exact = !!opts.exact;
    const filters = opts.filters || [];
    const pageSize = Number(opts.pageSize) || 20;
    const requestedPage = Number(opts.page) || 1;
    const sortField = opts.sortField || 'updatedAt';
    const sortDir = opts.sortDir === 'asc' ? 'asc' : 'desc';

    const matched = [];
    records.forEach(function (record) {
      if (!recordPassesFilters(record, filters, schema)) return;
      let match = null;
      if (keyword) {
        match = matchRecord(record, schema, keyword, exact);
        if (!match) return;
      }
      matched.push({ record: record, match: match });
    });

    const relevanceMode = !!keyword && !exact;
    const useRelevance = relevanceMode && !opts.explicitSort;
    matched.sort(function (a, b) {
      let result = 0;
      if (useRelevance) {
        result = (b.match.score || 0) - (a.match.score || 0);
        if (result === 0) {
          result = compareValues(a.record.updatedAt || '', b.record.updatedAt || '', 'desc');
        }
      } else {
        const av = getSortValue(a.record, sortField, schema);
        const bv = getSortValue(b.record, sortField, schema);
        result = compareValues(av, bv, sortDir);
      }
      if (result === 0) {
        result = String(a.record.recordId).localeCompare(String(b.record.recordId));
      }
      return result;
    });

    const total = matched.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(1, requestedPage), totalPages);
    const start = (page - 1) * pageSize;
    const rows = matched.slice(start, start + pageSize).map(function (item) {
      return {
        record: item.record,
        match: item.match
      };
    });

    let weakHint = false;
    let highRatio = 1;
    if (relevanceMode && rows.length) {
      const high = rows.filter(function (row) { return row.match && row.match.score >= 50; }).length;
      highRatio = high / rows.length;
      weakHint = highRatio < 0.7;
    }

    return {
      rows: rows,
      total: total,
      page: page,
      pageSize: pageSize,
      totalPages: totalPages,
      relevanceMode: relevanceMode,
      weakHint: weakHint,
      highRatio: highRatio
    };
  }

  function filterLabel(filter, schema) {
    const def = schema.find(function (field) { return field.code === filter.fieldCode; });
    const name = def ? (def.queryLabel || def.name) : filter.fieldCode;
    const unit = def && def.unit ? def.unit : '';
    if (filter.op === 'in') {
      const list = Array.isArray(filter.value) ? filter.value : [filter.value];
      return name + '：' + list.join('、');
    }
    if (filter.op === 'contains') {
      return name + '包含：' + filter.value;
    }
    if (filter.op === 'equals') {
      const isBool = def && def.type === 'boolean';
      return name + '：' + (filter.value === 'true' ? '是' : filter.value === 'false' ? '否' : filter.value) + (!isBool && unit ? ' ' + unit : '');
    }
    if (filter.op === 'between') {
      const min = filter.value && filter.value[0] ? filter.value[0] : '不限';
      const max = filter.value && filter.value[1] ? filter.value[1] : '不限';
      return name + '：' + min + ' ~ ' + max + (unit ? ' ' + unit : '');
    }
    if (filter.op === 'gte') return name + ' ≥ ' + filter.value + (unit ? ' ' + unit : '');
    if (filter.op === 'lte') return name + ' ≤ ' + filter.value + (unit ? ' ' + unit : '');
    return name;
  }

  function priceValidity(record) {
    const f = record.fields || {};
    if (!f.priceSource || !f.priceDate) {
      return { label: '待核验', tone: 'amber', note: '价格来源或基准日不完整，不得作为“当前有效指导价”使用。' };
    }
    if (f.effectiveTo && String(f.effectiveTo) < DEMO_TODAY) {
      return { label: '已过期', tone: 'red', note: '适用结束日早于当前日期，仅可用于历史参考。' };
    }
    if (f.effectiveFrom && String(f.effectiveFrom) > DEMO_TODAY) {
      return { label: '未生效', tone: 'amber', note: '适用开始日晚于当前日期，尚未生效。' };
    }
    return { label: '有效', tone: 'green', note: '价格来源与适用期完整；使用前仍需按数据集签核口径复核。' };
  }

  function parseTags(value) {
    return String(value || '').split(/[,，、]/).map(function (item) {
      return item.trim();
    }).filter(Boolean);
  }

  function downloadText(filename, content, mime) {
    const type = mime || 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 600);
  }

  function downloadCsv(filename, rows) {
    const csv = rows.map(function (row) {
      return row.map(function (cell) {
        const text = cell == null ? '' : String(cell);
        if (/[",\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
        return text;
      }).join(',');
    }).join('\r\n');
    downloadText(filename, '﻿' + csv, 'text/csv;charset=utf-8');
  }

  function nextId(prefix) {
    sequence += 1;
    return prefix + '-' + DEMO_TODAY.replace(/-/g, '') + '-' + String(sequence).padStart(4, '0');
  }

  function debounce(fn, wait) {
    let timer = null;
    return function () {
      const args = arguments;
      const context = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(context, args); }, wait);
    };
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  global.ZLT = global.ZLT || {};
  global.ZLT.utils = {
    DEMO_TODAY: DEMO_TODAY,
    $: $,
    $$: $$,
    escapeHtml: escapeHtml,
    normalize: normalize,
    isBlank: isBlank,
    formatDateTime: formatDateTime,
    formatDate: formatDate,
    formatNumber: formatNumber,
    formatFileSize: formatFileSize,
    maskPhone: maskPhone,
    valueToText: valueToText,
    fieldText: fieldText,
    isSearchableField: isSearchableField,
    primaryField: primaryField,
    highlight: highlight,
    matchValue: matchValue,
    matchLevel: matchLevel,
    matchRecord: matchRecord,
    recordPassesFilters: recordPassesFilters,
    queryRecords: queryRecords,
    filterLabel: filterLabel,
    priceValidity: priceValidity,
    parseTags: parseTags,
    downloadText: downloadText,
    downloadCsv: downloadCsv,
    nextId: nextId,
    debounce: debounce,
    clamp: clamp
  };
})(window);