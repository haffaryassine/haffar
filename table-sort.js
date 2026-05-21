/**
 * Tri des tableaux — offres & export
 */
(function (global) {
    'use strict';

    const STATUS_ORDER = { acceptee: 0, excessive: 1, anormalement_basse: 2 };

    const SORT_LABELS = {
        bestOffer: 'meilleure offre en premier',
        company: 'concurrent (A→Z)',
        amount: 'montant',
        technicalScore: 'note technique',
        status: 'statut',
        diffPercent: 'écart %',
        observation: 'observations'
    };

    global.offersTableSort = { column: 'bestOffer', direction: 'asc' };
    global.exportTableSort = { column: 'bestOffer', direction: 'asc' };

    function getSortState(tableId) {
        return tableId === 'offersTable' ? global.offersTableSort : global.exportTableSort;
    }

    function getSortLabel(column) {
        return SORT_LABELS[column] || column;
    }

    function sortOffersList(offers, sortState, ctx) {
        if (!offers || !offers.length) return [];

        const { column, direction } = sortState;
        const mult = direction === 'asc' ? 1 : -1;
        const sorted = [...offers];
        const best = ctx && ctx.bestOffer;
        const ref = ctx && ctx.referencePrice;

        if (column === 'bestOffer') {
            sorted.sort((a, b) => {
                if (best) {
                    if (a.id === best.id) return -1;
                    if (b.id === best.id) return 1;
                }
                const sa = STATUS_ORDER[a.status] ?? 9;
                const sb = STATUS_ORDER[b.status] ?? 9;
                if (sa !== sb) return (sa - sb) * mult;
                if (ref && ref.value != null) {
                    const da = Math.abs(a.amount - ref.value);
                    const db = Math.abs(b.amount - ref.value);
                    if (da !== db) return (da - db) * mult;
                }
                return (a.amount - b.amount) * mult;
            });
            return sorted;
        }

        sorted.sort((a, b) => {
            let cmp = 0;
            switch (column) {
                case 'company':
                    cmp = (a.company || '').localeCompare(b.company || '', 'fr', { sensitivity: 'base' });
                    break;
                case 'amount':
                    cmp = (a.amount || 0) - (b.amount || 0);
                    break;
                case 'technicalScore':
                    cmp = (a.technicalScore || 0) - (b.technicalScore || 0);
                    break;
                case 'status':
                    cmp = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
                    break;
                case 'diffPercent':
                    cmp = (a.diffPercent || 0) - (b.diffPercent || 0);
                    break;
                case 'observation': {
                    const obs = (o) => {
                        if (best && o.id === best.id) return 0;
                        if (o.status === 'excessive') return 2;
                        if (o.status === 'anormalement_basse') return 3;
                        return 1;
                    };
                    cmp = obs(a) - obs(b);
                    break;
                }
                default:
                    cmp = 0;
            }
            return cmp * mult;
        });

        return sorted;
    }

    function updateSortIndicators(tableId) {
        const table = document.getElementById(tableId);
        if (!table) return;

        const sortState = getSortState(tableId);
        table.querySelectorAll('thead th[data-sort]').forEach((th) => {
            th.classList.remove('sort-asc', 'sort-desc', 'sort-active');
            th.setAttribute('aria-sort', 'none');
            if (th.dataset.sort === sortState.column) {
                th.classList.add('sort-active');
                th.classList.add(sortState.direction === 'asc' ? 'sort-asc' : 'sort-desc');
                th.setAttribute('aria-sort', sortState.direction === 'asc' ? 'ascending' : 'descending');
            }
        });

        const labelId = tableId === 'offersTable' ? 'offersSortLabel' : 'exportSortLabel';
        const labelEl = document.getElementById(labelId);
        if (labelEl) {
            const dir = sortState.direction === 'asc' ? '↑' : '↓';
            labelEl.textContent = `Tri : ${getSortLabel(sortState.column)} ${dir}`;
        }
    }

    function initTableSorting(onSortChange) {
        ['offersTable', 'exportTable'].forEach((tableId) => {
            const table = document.getElementById(tableId);
            if (!table) return;

            table.querySelectorAll('thead th[data-sort]').forEach((th) => {
                if (th.dataset.sortBound === '1') return;
                th.dataset.sortBound = '1';
                th.addEventListener('click', () => {
                    const col = th.dataset.sort;
                    const sortState = getSortState(tableId);

                    if (sortState.column === col) {
                        sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
                    } else {
                        sortState.column = col;
                        sortState.direction = (col === 'amount' || col === 'diffPercent') ? 'asc' : 'asc';
                    }

                    updateSortIndicators(tableId);
                    if (typeof onSortChange === 'function') {
                        onSortChange(tableId);
                    }
                });

                th.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        th.click();
                    }
                });
            });

            updateSortIndicators(tableId);
        });
    }

    global.sortOffersList = sortOffersList;
    global.initTableSorting = initTableSorting;
    global.updateTableSortIndicators = updateSortIndicators;
    global.getSortLabel = getSortLabel;
})(typeof window !== 'undefined' ? window : globalThis);
