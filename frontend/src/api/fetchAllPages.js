export default async function fetchAllPages(api, path, params = {}, signal) {
  const rows = []
  let page = 1
  let lastPage = 1

  do {
    const response = await api.get(path, {
      params: { ...params, page, per_page: 100 },
      signal,
    })
    rows.push(...(response.data?.data ?? []))
    lastPage = Math.max(1, Number(response.data?.meta?.last_page ?? 1))
    page += 1
  } while (page <= lastPage)

  return rows
}
