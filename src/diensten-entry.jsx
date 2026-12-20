import "./index.css";
import DienstenRoute from "./components/diensten/DienstenRoute";
import { mount } from "./mount.jsx";

mount(<DienstenRoute pathname={window.location.pathname} />);
