/**
 * Améliorations UX — navigation, accessibilité, parcours guidé
 */
(function () {
    'use strict';

    const TAB_IDS = ['calcul', 'parametres', 'historique', 'rapport', 'export', 'juridique'];

    function updateWorkflowSteps() {
        const steps = document.querySelectorAll('.workflow-step');
        if (!steps.length) return;

        const estimation = document.getElementById('estimation');
        const offersCount = typeof state !== 'undefined' && state.offers ? state.offers.length : 0;
        const hasEstimation = estimation && estimation.value && parseFloat(estimation.value) > 0;
        let activeIndex = 0;
        if (hasEstimation) activeIndex = 1;
        if (offersCount > 0) activeIndex = 2;
        if (typeof referencePrice !== 'undefined' && referencePrice) activeIndex = 3;

        steps.forEach((step, i) => {
            step.classList.remove('active', 'done');
            if (i < activeIndex) step.classList.add('done');
            else if (i === activeIndex) step.classList.add('active');
        });
    }

    function enhanceSwitchTab() {
        const original = window.switchTab;
        if (!original) return;

        window.switchTab = function (tabName) {
            original(tabName);
            const hash = tabName === 'calcul' ? '' : tabName;
            if (history.replaceState) {
                history.replaceState(null, '', hash ? `#${hash}` : location.pathname);
            }
            document.querySelectorAll('#mainTabs .nav-link').forEach((btn) => {
                const onclick = btn.getAttribute('onclick') || '';
                const isActive = onclick.includes(`'${tabName}'`);
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
            updateWorkflowSteps();
        };
    }

    function initFromHash() {
        const hash = (location.hash || '').replace('#', '');
        if (hash && TAB_IDS.includes(hash)) {
            window.switchTab(hash);
        }
    }

    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.target.matches('input, textarea, select') && !e.ctrlKey && !e.metaKey) return;

            if (e.key === '?' || (e.shiftKey && e.key === '/')) {
                e.preventDefault();
                if (typeof showHelp === 'function') showHelp();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                if (typeof saveCurrentCalculation === 'function') saveCurrentCalculation();
            }
            if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '6') {
                const idx = parseInt(e.key, 10) - 1;
                if (TAB_IDS[idx]) {
                    e.preventDefault();
                    window.switchTab(TAB_IDS[idx]);
                }
            }
        });
    }

    function setupAutoSaveListeners() {
        ['autoSave', 'showNotifications'].forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('change', () => {
                if (typeof state === 'undefined') return;
                state[id] = el.checked;
                if (typeof saveToLocalStorage === 'function') saveToLocalStorage();
            });
        });
    }

    function setupEstimationFormat() {
        const est = document.getElementById('estimation');
        if (!est) return;
        est.setAttribute('inputmode', 'decimal');
        est.setAttribute('aria-describedby', 'estimationHelp');
    }

    function observeCalculationUpdates() {
        const original = window.updateCalculation;
        if (!original) return;
        window.updateCalculation = function () {
            original.apply(this, arguments);
            updateWorkflowSteps();
        };
    }

    function showOnboardingOnce() {
        if (localStorage.getItem('haffar_onboarding_done')) return;
        setTimeout(() => {
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    title: 'Bienvenue',
                    html: `
                        <p class="text-start mb-2">Cette application calcule le <strong>prix de référence (P)</strong> selon le <strong>Décret n° 2-22-431</strong> (marchés publics marocains).</p>
                        <ol class="text-start small">
                            <li>Saisissez l'estimation (E) et le type de marché</li>
                            <li>Ajoutez les offres des concurrents</li>
                            <li>Consultez P, la meilleure offre et les seuils (art. 44)</li>
                            <li>Exportez PDF / Excel pour vos dossiers</li>
                        </ol>
                        <p class="text-start small text-muted mb-0">Raccourcis : <kbd>Ctrl+S</kbd> sauvegarder · <kbd>?</kbd> aide</p>
                    `,
                    icon: 'info',
                    confirmButtonText: 'Commencer',
                    confirmButtonColor: '#006233'
                });
                localStorage.setItem('haffar_onboarding_done', '1');
            }
        }, 800);
    }

    function patchLegalInfo() {
        const original = window.showLegalInfo;
        if (!original) return;
        window.showLegalInfo = function () {
            Swal.fire({
                title: 'Cadre juridique — Marchés publics (Maroc)',
                html: `
                    <div class="text-start" style="max-height: 60vh; overflow-y: auto;">
                        <p><strong>Décret n° 2-22-431</strong> du 8 mars 2023 — fixe les seuils et règles de passation (BO n° 7090 du 6 avril 2023).</p>
                        <hr>
                        <h6>Article 43 — Prix de référence</h6>
                        <p class="small">P est déterminé à partir de l'estimation administrative (E) et de la moyenne des offres financières régulières retenues après écartement.</p>
                        <p class="small font-monospace bg-light p-2 rounded">P = (E + moyenne des offres valables) / 2</p>
                        <h6 class="mt-3">Article 44 — Seuils d'écartement</h6>
                        <ul class="small">
                            <li><strong>Travaux</strong> : excessive &gt; E+20% · anormalement basse &lt; E−20%</li>
                            <li><strong>Fournitures / Services / Études</strong> : excessive &gt; E+20% · anormalement basse &lt; E−25%</li>
                        </ul>
                        <h6 class="mt-3">Textes connexes</h6>
                        <ul class="small">
                            <li>Loi n° 12-12 relative aux marchés publics</li>
                            <li>Instruction générale des marchés publics (mise à jour post-décret 2023)</li>
                        </ul>
                        <p class="small text-muted mt-2">L'outil aide au calcul ; la décision d'attribution relève de la commission et du maître d'ouvrage.</p>
                    </div>
                `,
                icon: 'info',
                confirmButtonText: 'Compris',
                confirmButtonColor: '#006233',
                width: '640px'
            });
        };
    }

    document.addEventListener('DOMContentLoaded', () => {
        setupEstimationFormat();
        setupAutoSaveListeners();
        setupKeyboardShortcuts();
        observeCalculationUpdates();
        enhanceSwitchTab();
        patchLegalInfo();
        initFromHash();
        updateWorkflowSteps();
        showOnboardingOnce();

        document.querySelectorAll('#mainTabs .nav-link').forEach((btn) => {
            btn.setAttribute('role', 'tab');
        });
    });
})();
