import { Route, Routes } from 'react-router';
import { FoundationLayout } from './layouts/FoundationLayout';
import { FoundationPage } from './pages/FoundationPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<FoundationLayout />}>
        <Route index element={<FoundationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
