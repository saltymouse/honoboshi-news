/**
 * Convert UNIX time to JS Date
 *
 * @param time Creation date of the item, in Unix Time.
 * @returns
 */
export function getTimeAsDate(time: number) {
  return new Date(time * 1000)
}

/**
 * Prints the date in relative human time
 *
 * @param pubDate Creation date of the item
 */
export function printTimeAgo(time: number, locale = 'en') {
  console.log(locale)
  const pubDate = getTimeAsDate(time)
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const ms = Date.now() - pubDate.getTime()
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(ms / 1000 / 60)
  const hours = Math.floor(ms / 1000 / 60 / 60)
  const days = Math.floor(ms / 1000 / 60 / 60 / 24)
  const weeks = Math.floor(ms / 1000 / 60 / 60 / 24 / 7)

  if (weeks > 0) {
    return rtf.format(-weeks, 'week')
  } else if (days > 0) {
    return rtf.format(-days, 'day')
  } else if (hours > 0) {
    return rtf.format(-hours, 'hour')
  } else if (minutes > 0) {
    return rtf.format(-minutes, 'minute')
  } else if (seconds > 0) {
    return rtf.format(-seconds, 'second')
  }
}
