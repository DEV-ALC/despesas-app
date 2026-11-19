import { Outlet } from 'react-router'

import AppLayout from '@/shared/components/app-layout'

export default function PrivateLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
