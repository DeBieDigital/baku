import Contact from "./components/Contact";
import Diensten from "./components/Diensten";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Machinepark from "./components/Machinepark";
import OverOns from "./components/OverOns";

// Header sits in the page-wide wrapper so it stays sticky on the whole page,
// not only while the hero is in view.
function App() {
  return (
    <div className="bg-white">
      <Header />
      <main>
        <Hero />
        <Diensten />
        <Machinepark />
        <OverOns />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
