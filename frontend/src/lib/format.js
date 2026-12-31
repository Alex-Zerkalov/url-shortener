const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const number = new Intl.NumberFormat('en-US');

export const formatDate = (value) => date.format(new Date(value));
export const formatNumber = (value) => number.format(value);

/** https://example.com/page/ -> example.com/page: протокол у списку лише займає місце. */
export const withoutProtocol = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
