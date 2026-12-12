// Router fixture (quality 2026-12-11, A1): Area's navigating parts inside a LinkProvider whose component is a small
// client router's link, as an app's router link is: it takes href and the anchor's props, and on a plain click moves
// the history itself (pushState) instead of letting the browser load the page. window.__log records each navigation
// the router made; window.__token is set once per page load, so a reload shows as a new token.
import { forwardRef, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LinkProvider, Nav, NavItem, Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
window.__token = Math.random();

const RouterLink = forwardRef(function RouterLink({ href, onClick, ...rest }, ref) {
  return <a {...rest} ref={ref} href={href} data-router="" onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.pushState(null, "", href);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.__log.push(href);
  }} />;
});

function App() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => { const on = () => setPath(location.pathname); window.addEventListener("popstate", on); return () => window.removeEventListener("popstate", on); }, []);
  return <LinkProvider component={RouterLink}>
    <div style={{ display: "flex", gap: 24, padding: 24 }}>
      <Nav aria-label="Pages" style={{ inlineSize: 200 }}>
        <NavItem id="nav-home" href="/home" current={path === "/home"}>Home</NavItem>
        <NavItem id="nav-projects" href="/projects" current={path === "/projects"}>Projects</NavItem>
      </Nav>
      <div>
        <Breadcrumb><BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink id="crumb-projects" href="/projects">Projects</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Plan</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList></Breadcrumb>
        <p id="path">{path}</p>
      </div>
    </div>
  </LinkProvider>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
