import React, { useEffect, useState, useCallback } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { fetchArtworksPage } from '../services/api'
import { Artwork } from '../types'
import SelectionPanel from './SelectionPanel'

const ROWS_PER_PAGE = 10

export default function ArtTable() {
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<Artwork[]>([])
  const [totalRecords, setTotalRecords] = useState(0)
  const [loading, setLoading] = useState(false)

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [selectedPreviewMap, setSelectedPreviewMap] = useState<Map<number, { id: number; title: string }>>(new Map())

  const loadPage = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const { rows: data, total } = await fetchArtworksPage(p, ROWS_PER_PAGE)
      setRows(data)
      setTotalRecords(total)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPage(page) }, [page, loadPage])

  const selectedCurrentPage = rows.filter(r => selectedIds.has(r.id))

  const onSelectionChange = (e: any) => {
    const newSelected = e.value as Artwork[]
    const visibleIds = rows.map(r => r.id)

    setSelectedIds(prev => {
      const copy = new Set(prev)
      newSelected.forEach(s => {
        copy.add(s.id)
        setSelectedPreviewMap(prevMap => {
          const m = new Map(prevMap)
          m.set(s.id, { id: s.id, title: s.title })
          return m
        })
      })
      visibleIds.forEach(id => {
        const stillSelected = newSelected.find(ns => ns.id === id)
        if (!stillSelected) {
          copy.delete(id)
          setSelectedPreviewMap(prevMap => {
            const m = new Map(prevMap)
            m.delete(id)
            return m
          })
        }
      })
      return copy
    })
  }

  const toggleSelectAllOnPage = (checked: boolean) => {
    setSelectedIds(prev => {
      const copy = new Set(prev)
      if (checked) {
        rows.forEach(r => {
          copy.add(r.id)
          setSelectedPreviewMap(prevMap => {
            const m = new Map(prevMap)
            m.set(r.id, { id: r.id, title: r.title })
            return m
          })
        })
      } else {
        rows.forEach(r => {
          copy.delete(r.id)
          setSelectedPreviewMap(prevMap => {
            const m = new Map(prevMap)
            m.delete(r.id)
            return m
          })
        })
      }
      return copy
    })
  }

  const headerCheckbox = (
    <div>
      <input
        type="checkbox"
        onChange={(e) => toggleSelectAllOnPage(e.target.checked)}
        checked={rows.length > 0 && rows.every(r => selectedIds.has(r.id))}
      />
    </div>
  )

  const deselect = (id: number) => {
    setSelectedIds(prev => {
      const copy = new Set(prev)
      copy.delete(id)
      return copy
    })
    setSelectedPreviewMap(prevMap => {
      const m = new Map(prevMap)
      m.delete(id)
      return m
    })
  }

  const clearAll = () => {
    setSelectedIds(new Set())
    setSelectedPreviewMap(new Map())
  }

  return (
    <div className="grid">
      <div className="col-9">
        <div className="card">
          <h2>Artworks (server-side pagination)</h2>
          <DataTable
            value={rows}
            paginator
            first={(page - 1) * ROWS_PER_PAGE}
            rows={ROWS_PER_PAGE}
            totalRecords={totalRecords}
            lazy
            onPage={(e) => setPage(Math.floor(e.first / e.rows) + 1)}
            selectionMode="checkbox"
            selection={selectedCurrentPage}
            onSelectionChange={onSelectionChange}
            header={headerCheckbox}
            loading={loading}
          >
            <Column selectionMode="multiple" style={{ width: '3em' }}></Column>
            <Column field="title" header="Title"></Column>
            <Column field="place_of_origin" header="Place"></Column>
            <Column field="artist_display" header="Artist"></Column>
            <Column field="inscriptions" header="Inscriptions"></Column>
            <Column field="date_start" header="Start"></Column>
            <Column field="date_end" header="End"></Column>
          </DataTable>
        </div>
      </div>

      <div className="col-3">
        <SelectionPanel
          selectedCount={selectedIds.size}
          onClearAll={clearAll}
          selectedPreview={Array.from(selectedPreviewMap.values())}
          onDeselect={deselect}
        />
      </div>
    </div>
  )
}
