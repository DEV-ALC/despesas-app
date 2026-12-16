import { Navigate, Route, Routes } from 'react-router'

import CartaoRoute from '@/app/(app)/cartao/page'
import DespesasFixasRoute from '@/app/(app)/despesas-fixas/page'
import DespesasRoute from '@/app/(app)/despesas/page'
import EntradasRoute from '@/app/(app)/entradas/page'
import PrivateLayout from '@/app/(app)/layout'
import MenuRoute from '@/app/(app)/menu/page'
import MetasRoute from '@/app/(app)/metas/page'
import NotFoundRoute from '@/app/not-found/page'
import DownloadPage from '@/modules/download/pages/download-page'
import { AppRoutePath } from '@/shared/enums/routes.enum'
import { Capacitor } from '@capacitor/core'

export default function AppRouter() {
  return (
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
  )
}
