import { Snackbar, Alert } from '@mui/material'

export type AlertSeverity = 'success' | 'error' | 'warning' | 'info'

export interface AlertsProps {
  open: boolean
  message: string
  severity: AlertSeverity
  onClose: () => void
  autoHideDuration?: number | null
}

export const Alerts: React.VFC<AlertsProps> = ({
  open,
  message,
  severity,
  onClose,
  autoHideDuration = 3000,
}) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert severity={severity} onClose={onClose}>
        {message}
      </Alert>
    </Snackbar>
  )
}