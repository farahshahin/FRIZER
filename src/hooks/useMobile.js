import { useEffect, useState } from "react";

export default function useMobile(breakpoint = 768) {
    const query = `(max-width: ${breakpoint - 0.02}px)`;
    const [isMobile, setIsMobile] = useState(() => window.matchMedia(query).matches);
    useEffect(() => {
        const mediaQuery = window.matchMedia(query);
        const handleChange = (event) => setIsMobile(event.matches);
        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, [query]);
    return isMobile;
}
