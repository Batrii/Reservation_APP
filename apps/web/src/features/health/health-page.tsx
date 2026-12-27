import { useEffect, useState } from 'react'
import { Activity } from 'lucide-react'
import { Card } from '@/components/ui/card'

function Check({ label, path }: { label: string; path: string }) {
  const [status, setStatus] = useState('Checking…')
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    async function check() {
      try {
        const response = await fetch(path, { signal: controller.signal })
        setStatus(
          response.ok && (await response.json()).status === 'ok'
            ? 'Healthy'
            : 'Unavailable',
        )
      } catch {
        setStatus('Unavailable')
      } finally {
        clearTimeout(timeout)
      }
    }
    void check()
    return () => {
      controller.abort()
      clearTimeout(timeout)
    }
  }, [path])
  return (
    <div className="flex justify-between py-4">
      <span>{label}</span>
      <span
        role="status"
        className={status === 'Unavailable' ? 'text-red-700' : 'text-primary'}
      >
        {status}
      </span>
    </div>
  )
}
export function HealthPage() {
  return (
    <main className="mx-auto max-w-lg px-5 py-24">
      <p className="mb-5 flex items-center gap-2 font-semibold text-primary">
        <Activity aria-hidden />
        Reserver
      </p>
      <Card className="px-6">
        <h1 className="text-2xl font-semibold tracking-tight">System status</h1>
        <div className="divide-y border-y">
          <Check label="API" path="/api/health" />
          <Check label="Database readiness" path="/api/health/ready" />
        </div>
        <button
          className="self-start rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          onClick={() => window.location.reload()}
        >
          Check again
        </button>
      </Card>
    </main>
  )
}
