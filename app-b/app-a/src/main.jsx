import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import './styles.css';

function BookPage() {
  return (
    <section>
      <h1>Đặt phòng</h1>
      <div className="card narrow"><BookingForm /></div>
    </section>
  );
}

const pages = [
  {id: 'dat-phong', label: 'Đặt phòng', Component: BookPage},
  {id: 'phong-hop', label: 'Phòng họp', Component: RoomsPage},
  {id: 'lich-cua-toi', label: 'Lịch của tôi', Component: MyBookingsPage},
];

const currentId = () => {
  const id = window.location.hash.replace(/^#\/?/, '');
  return pages.some((page) => page.id === id) ? id : pages[0].id;
};

function App() {
  const [pageId, setPageId] = useState(currentId);
  useEffect(() => {
    const onHash = () => setPageId(currentId());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const {Component} = pages.find((page) => page.id === pageId);
  return (
    <>
      <header className="topbar">
        <span className="brand">Đặt phòng họp</span>
        <nav>
          {pages.map((page) => (
            <a key={page.id} href={`#/${page.id}`} className={page.id === pageId ? 'active' : ''} aria-current={page.id === pageId ? 'page' : undefined}>
              {page.label}
            </a>
          ))}
        </nav>
      </header>
      <main>
        <Component key={pageId} />
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
