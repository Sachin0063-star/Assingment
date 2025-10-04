import { Artwork, ApiResponse } from '../types'


const BASE = 'https://api.artic.edu/api/v1/artworks'


export async function fetchArtworksPage(page = 1, limit = 10): Promise<{ rows: Artwork[]; total: number }> {
// The public API supports `page` but uses a `limit` query param called `limit` as well.
const url = new URL(BASE)
url.searchParams.set('page', String(page))
url.searchParams.set('limit', String(limit))
// We'll request only fields we need to reduce payload
url.searchParams.set('fields', 'id,title,place_of_origin,artist_display,inscriptions,date_start,date_end')


const res = await fetch(url.toString())
if (!res.ok) throw new Error('Network error ' + res.status)
const json = await res.json() as ApiResponse


const rows = (json.data || []).map((r: any) => ({
id: r.id,
title: r.title,
place_of_origin: r.place_of_origin,
artist_display: r.artist_display,
inscriptions: r.inscriptions,
date_start: r.date_start,
date_end: r.date_end
})) as Artwork[]


const total = (json.pagination && typeof json.pagination.total === 'number') ? json.pagination.total : 0


return { rows, total }
}