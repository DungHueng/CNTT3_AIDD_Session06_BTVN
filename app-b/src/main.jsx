import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import './styles.css';

// Mỗi màn có địa chỉ riêng để F5 vẫn ở màn đó (AGENTS.md, quyết định 2).
const PAGES = [
  {path: '#/dat-phong', label: 'Đặt phòng', Page: BookingForm},
  {path: '#/phong-hop', label: 'Phòng họp', Page: RoomsPage},
  {path: '#/lich-cua-toi', label: 'Lịch của tôi', Page: MyBookingsPage},
];

const currentPage = () => PAGES.find((page) => page.path === window.location.hash) ?? PAGES[0];

function App() {
  const [page, setPage] = useState(currentPage);
  useEffect(() => {
    const onHashChange = () => setPage(currentPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const {Page} = page;
  return (
    <>
      <header className="topbar">
        <a className="brand" href={PAGES[0].path}>Đặt phòng họp</a>
        <nav>
          {PAGES.map((item) => (
            <a key={item.path} href={item.path} className={item === page ? 'active' : undefined} aria-current={item === page ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main><Page key={page.path} /></main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
