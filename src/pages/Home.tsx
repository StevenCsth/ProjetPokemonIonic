import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  IonPage,
  IonContent,
  IonSearchbar,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonItem,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
} from "@ionic/react";
import { useHistory } from "react-router-dom";
import Card from "../components/Card";
import CardSkeleton from "../components/CardSkeleton";
import { useFilteredPokemons } from "../hooks/useFilteredPokemons";
import { usePokemonList } from "../hooks/usePokemonList";
import {
  DEFAULT_FILTERS,
  GENERATIONS,
  generationLabel,
  type EvoFilter,
  type Filters,
  type TypeMode,
} from "../lib/filters";
import { getIdFromUrl, spriteUrl } from "../lib/pokemon";
import { TYPES } from "../lib/typeChart";
import "./Home.css";

const PAGE_SIZE = 20;
const SORTED_TYPES = [...TYPES].sort((a, b) => a.localeCompare(b));

const Home: React.FC = () => {
  const history = useHistory();
  const contentRef = useRef<HTMLIonContentElement | null>(null);

  const { pokemons, loading, error, retry } = usePokemonList();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const { filtered, typesIndex, loadingFilters, evolutionProgress } = useFilteredPokemons(
    pokemons,
    deferredSearch,
    filters
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  const updateFilters = (patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const handleSelect = useCallback(
    (name: string) => history.push(`/pokemon/${name}`),
    [history]
  );

  useEffect(() => {
    void contentRef.current?.scrollToTop(250);
  }, [currentPage]);

  const showSkeletons = loading || loadingFilters;

  return (
    <IonPage className="home-page">
      <IonContent ref={contentRef} className="home-content">
        <div className="home-search-wrap">
          <IonSearchbar
            value={search}
            onIonInput={(e) => {
              setSearch(e.detail.value ?? "");
              setPage(1);
            }}
            placeholder="Search a Pokémon..."
            className="search-bar"
          />
        </div>

        <div className="home-filters">
          <IonItem lines="none" className="filter-item">
            <IonLabel>Types</IonLabel>
            <IonSelect
              multiple
              value={filters.types}
              placeholder="All"
              onIonChange={(e) => updateFilters({ types: e.detail.value ?? [] })}
            >
              {SORTED_TYPES.map((t) => (
                <IonSelectOption key={t} value={t}>
                  {t}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>

          <IonItem lines="none" className="filter-item">
            <IonLabel>Generation</IonLabel>
            <IonSelect
              value={filters.generation}
              placeholder="All"
              onIonChange={(e) => updateFilters({ generation: e.detail.value })}
            >
              <IonSelectOption value="all">All</IonSelectOption>
              {GENERATIONS.map((g) => (
                <IonSelectOption key={g} value={g}>
                  {generationLabel(g)}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>

          <div className="filter-segments">
            <div className="filter-segment">
              <div className="filter-segment-label">Type mode</div>
              <IonSegment
                value={filters.typeMode}
                onIonChange={(e) => updateFilters({ typeMode: e.detail.value as TypeMode })}
              >
                <IonSegmentButton value="all">
                  <IonLabel>All</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="mono">
                  <IonLabel>Monotype</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="multi">
                  <IonLabel>Multitype</IonLabel>
                </IonSegmentButton>
              </IonSegment>
            </div>

            <div className="filter-segment">
              <div className="filter-segment-label">Evolution</div>
              <IonSegment
                value={filters.evo}
                onIonChange={(e) => updateFilters({ evo: e.detail.value as EvoFilter })}
              >
                <IonSegmentButton value="all">
                  <IonLabel>All</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="stage1">
                  <IonLabel>Stage 1</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="no_evo">
                  <IonLabel>No evo</IonLabel>
                </IonSegmentButton>
              </IonSegment>
            </div>
          </div>

          <div className="filters-actions">
            <IonButton
              fill="outline"
              className="pagination-btn"
              onClick={() => updateFilters(DEFAULT_FILTERS)}
            >
              Reset filters
            </IonButton>
          </div>
        </div>

        {loadingFilters && (
          <div className="filters-loading" role="status">
            <IonSpinner name="dots" />{" "}
            {evolutionProgress
              ? `Analyzing evolutions… ${evolutionProgress.done}/${evolutionProgress.total}`
              : "Loading filter data…"}
          </div>
        )}

        {error ? (
          <div className="filters-loading" role="alert">
            Unable to load the Pokédex.{" "}
            <IonButton size="small" fill="outline" onClick={retry}>
              Retry
            </IonButton>
          </div>
        ) : (
          <div className="pokemon-grid" aria-busy={showSkeletons}>
            {showSkeletons
              ? Array.from({ length: PAGE_SIZE }, (_, i) => <CardSkeleton key={i} />)
              : pageItems.map((poke) => (
                  <Card
                    key={poke.name}
                    name={poke.name}
                    image={spriteUrl(getIdFromUrl(poke.url))}
                    types={typesIndex ? (typesIndex[poke.name] ?? []) : undefined}
                    onSelect={handleSelect}
                  />
                ))}
          </div>
        )}

        {!showSkeletons && !error && filtered.length === 0 && (
          <div className="filters-loading">No Pokémon match your search.</div>
        )}

        <div className="pagination-controls">
          <IonButton onClick={() => setPage(1)} disabled={currentPage === 1} className="pagination-btn">
            ⏮
          </IonButton>
          <IonButton
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            ◀
          </IonButton>
          <span className="page-info">
            Page {currentPage} / {totalPages}
          </span>
          <IonButton
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            ▶
          </IonButton>
          <IonButton
            onClick={() => setPage(totalPages)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            ⏭
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
