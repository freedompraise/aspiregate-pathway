import { ViteReactSSG } from "vite-react-ssg";
import { routes } from "./routes";
import "@fontsource/squada-one/latin-400.css";
import "@fontsource-variable/archivo/wdth.css";
import "./index.css";

export const createRoot = ViteReactSSG({ routes });
