import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useProgress } from './useProgress.js'

export function ResetLevelDialog({ ids, levelId, levelName }) {
  const [open, setOpen] = useState(false)
  const { dispatch } = useProgress()
  return <><Button onClick={() => setOpen(true)} variant="ghost">Đặt lại cấp độ</Button><ConfirmDialog open={open} title={`Đặt lại ${levelName}?`} description="Trạng thái Đã học và Cần ôn của cấp độ này sẽ bị xóa trên thiết bị này." confirmLabel="Đặt lại cấp độ" onCancel={() => setOpen(false)} onConfirm={() => { dispatch({ type: 'resetLevel', ids, levelId }); setOpen(false) }} /></>
}
