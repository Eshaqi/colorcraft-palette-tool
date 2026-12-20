import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1240px] px-[18px] md:px-8">
        <Header />
        <h1>Color Craft with react</h1>

        <Footer />
      </div>
    </div>
  );
}

export default App;
