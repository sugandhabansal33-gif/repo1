import axios from "axios";
import { useState, useEffect, useRef } from "react";

const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(255px, 1fr))",
    gap: "1rem",
};

export function App() {
    const [movies, setMovies] = useState([]);
    const [title, setTitle] = useState("");
    const [debouncedTitle, setDebouncedTitle] = useState("");
    const [error, setError] = useState("");

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    const endRef = useRef(null);
    const loadingRef = useRef(false);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setDebouncedTitle(title);
        }, 900);

        return () => clearTimeout(timeoutId);
    }, [title]);

    const filteredMovies = movies.filter((movie) =>
        movie.title?.toLowerCase().includes(debouncedTitle.trim().toLowerCase())
    );

    useEffect(() => {
        const controller = new AbortController();

        const getMovies = async () => {
            loadingRef.current = true;
            setLoadError(false);
            setLoading(true);
            setError("");

            try {
                const apiKey = import.meta.env.VITE_TMDB_API_KEY;
                if (!apiKey) {
                    throw new Error("Missing VITE_TMDB_API_KEY in your .env file");
                }

                const res = await axios.get(
                    "https://api.themoviedb.org/3/discover/movie",
                    {
                        params: {
                            api_key: apiKey,
                            page,
                        },
                        signal: controller.signal,
                    }
                );

                const incoming = res.data.results || [];
                const totalPages = res.data.total_pages || 1;

                setMovies((prev) => {
                    if (page === 1) return incoming;
                    const seenIds = new Set(prev.map((m) => m.id));
                    const uniqueNew = incoming.filter((m) => !seenIds.has(m.id));
                    return [...prev, ...uniqueNew];
                });

                setHasMore(page < totalPages);
            } catch (err) {
                if (!axios.isCancel(err)) {
                    console.error(err);
                    if (page === 1) {
                        setError(err.message || "Failed to load movies");
                    } else {
                        setLoadError(true);
                    }
                }
            } finally {
                loadingRef.current = false;
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        getMovies();

        return () => controller.abort();
    }, [page, retryCount]);

    useEffect(() => {
        if (!endRef.current || !hasMore || loading || loadError) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !loadingRef.current) {
                    loadingRef.current = true;
                    setPage((current) => current + 1);
                }
            }
        );
        observer.observe(endRef.current);
        return () => observer.disconnect();
    }, [hasMore, loading, loadError]);
    return (
        <div className="hf bg71">
            <div className="bh5 p2 fxc jsb bg50">
                <h3>Movies App</h3>
                <input
                    type="text"
                    name="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="search title.."
                    className="w15"
                />
                <button type="button" onClick={() => setTitle("")}>
                    Clear
                </button>
            </div>

            {error && <p className="p2">{error}</p>}

            {!error && (
                <>
                    <main className="p2 mt2" style={gridStyle}>
                        {filteredMovies.length > 0 ? (
                            filteredMovies.map((data) =>
                                data.poster_path ? (
                                    <div key={data.id}>
                                        <img
                                            src={`https://image.tmdb.org/t/p/w500${data.poster_path}`}
                                            alt={data.title || "Movie Poster"}
                                            style={{ width: "100%", display: "block" }}
                                        />
                                    </div>
                                ) : null
                            )
                        ) : !loading ? (
                            <p>No movies match "{debouncedTitle}".</p>
                        ) : null}
                    </main>
                    <div ref={endRef} aria-hidden="true" style={{height:"1px"}}/>
                    {/* {loading && <p className="p2">Loading movies...</p>}
                    {loadError && (
                        <p className="p2">
                            Could not load more movies.{" "}
                            <button
                                type="button"
                                onClick={() => {
                                    setLoadError(false);
                                    setRetryCount((c) => c + 1);
                                }}
                            >
                                Retry
                            </button>
                        </p>
                    )} */}
                    <div ref={endRef} style={{ height: "1px" }} />
                </>
            )}
        </div>
    );
}