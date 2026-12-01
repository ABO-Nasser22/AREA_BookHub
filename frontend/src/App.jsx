import Footer from './components/Footer';
import LibraryPage from './components/LibraryPage';
import MobileBottomNav from './components/MobileBottomNav';
import Navbar from './components/Navbar';
import ToastContainer from './components/ToastContainer';
import { AreaProvider } from './context/AreaContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import BooksPage from './pages/BooksPage';
import HomePage from './pages/HomePage';
import ReadingSpacesPage from './pages/ReadingSpacesPage';
import {
  AccountPage,
  CartPage,
  HobbyHubPage,
  SellBookPage,
} from './pages/SecondaryPages';

function AppRoutes() {
  const { pathname, searchParams, navigate } = useRouter();

  if (pathname === '/auth') {
    const modeParam = searchParams.get('mode');
    const initialMode = modeParam === 'signup' ? 'signup' : 'signin';
    return (
      <LibraryPage
        initialMode={initialMode}
        initialLit={false}
        onBack={() => navigate('/')}
      />
    );
  }

  let content;
  if (pathname === '/books') {
    content = <BooksPage />;
  } else if (pathname === '/reading-spaces') {
    content = <ReadingSpacesPage />;
  } else if (pathname === '/hobby-hub') {
    content = <HobbyHubPage />;
  } else if (pathname === '/sell-a-book') {
    content = <SellBookPage />;
  } else if (pathname === '/cart') {
    content = <CartPage />;
  } else if (pathname === '/account') {
    content = <AccountPage />;
  } else {
    content = <HomePage />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{content}</main>
      <Footer />
      <MobileBottomNav />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AreaProvider>
        <AppRoutes />
      </AreaProvider>
    </RouterProvider>
  );
}
