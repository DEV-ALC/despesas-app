import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import { AppRoutePath } from '@/shared/enums/routes.enum'
import { Capacitor } from '@capacitor/core'
import { Box, CircularProgress } from '@mui/material'

const CartaoRoute = lazy(() => import('@/app/(app)/cartao/page'))
const DespesasFixasRoute = lazy(() => import('@/app/(app)/despesas-fixas/page'))
const DespesasRoute = lazy(() => import('@/app/(app)/despesas/page'))
const EntradasRoute = lazy(() => import('@/app/(app)/entradas/page'))
const PrivateLayout = lazy(() => import('@/app/(app)/layout'))
const MenuRoute = lazy(() => import('@/app/(app)/menu/page'))
const MetasRoute = lazy(() => import('@/app/(app)/metas/page'))
const NotFoundRoute = lazy(() => import('@/app/not-found/page'))
const DownloadPage = lazy(() => import('@/modules/download/pages/download-page'))

export default function AppRouter() {
  return (
    <Suspense
      fallback={
        <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </Box>
      }
    >
      <Routes>
        {!Capacitor.isNativePlatform() && (
          <Route path={AppRoutePath.DOWNLOAD} element={<DownloadPage />} />
        )}
        <Route path={AppRoutePath.LOGIN} element={<Navigate to={AppRoutePath.MENU} replace />} />
        <Route element={<PrivateLayout />}>
          <Route path={AppRoutePath.MENU} element={<MenuRoute />} />
          <Route path={AppRoutePath.DESPESAS} element={<DespesasRoute />} />
          <Route path={AppRoutePath.DESPESAS_FIXAS} element={<DespesasFixasRoute />} />
          <Route path={AppRoutePath.CARTAO} element={<CartaoRoute />} />
          <Route path={AppRoutePath.ENTRADAS} element={<EntradasRoute />} />
          <Route path={AppRoutePath.ACCOUNT} element={<MetasRoute />} />
        </Route>
        <Route path="*" element={<NotFoundRoute />} />
      </Routes>
    </Suspense>
  )
}
