export interface Artwork {
id: number
title: string
place_of_origin?: string
artist_display?: string
inscriptions?: string
date_start?: number | null
date_end?: number | null
}


export interface ApiResponse {
data: any[]
pagination: {
total: number
current_page: number
total_pages: number
}
}