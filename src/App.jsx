import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Home, { PAGES } from './components/Home';
import Blog from './components/Blog';

// A routed page should open at its top, not wherever the last one was left.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <Analytics />
      <ScrollToTop />
      <Routes>
        {PAGES.map((p) => (
          <Route key={p.id} path={p.path} element={<Home page={p.id} />} />
        ))}
        <Route path="/blogs/:slug" element={<Blog />} />
        <Route path="*" element={<Home page="about" />} />
      </Routes>
    </BrowserRouter>
  );
}
