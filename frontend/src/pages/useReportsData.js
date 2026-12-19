import { useEffect, useState } from 'react'
import api from '../api/client'
import './reports.css'

export default function useReportsData(path) {
  const [state, setState] = useState({ busy: true })
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    api.get(path, { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return
      if (path === '/admin/stats') {
        if (data?.total_bikes == null) throw new Error('Invalid statistics')
      } else if (!Array.isArray(data)) throw new Error('Expected list')
      setState({ data })
    }).catch(error => {
      if (!controller.signal.aborted) setState({ error: error.response?.status === 403
        ? 'Administrator access required.' : 'Unable to load data. Check your connection and retry.' })
    })
    return () => controller.abort()
  }, [path, version])
  function refresh() {
    setState({ busy: true })
    setVersion(v => v + 1)
  }
  return { ...state, refresh }
}
