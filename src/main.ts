import {
  AREA_SUMMARY,
  TOUR_STOPS,
  VASTU_CHECKS,
  type CutawayLevel,
  type ExploreMode,
  type FloorLevelId,
  type LightingPreset,
} from './data/rooms';
import { VillaStage } from './scene/stage';
import { renderFloorPlanInto, type PlanLevel } from './ui/floorplan2d';

function hasWebGL(canvas: HTMLCanvasElement): boolean {
  try {
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

function init(): void {
  const canvas = document.getElementById('villa-canvas') as HTMLCanvasElement | null;
  const fallback = document.getElementById('webgl-fallback');
  if (!canvas || !hasWebGL(canvas)) {
    if (fallback) fallback.hidden = false;
    return;
  }

  const stage = new VillaStage(canvas);

  const topbar = document.getElementById('topbar') as HTMLElement;
  const bottomDock = document.getElementById('bottom-dock') as HTMLElement;
  const hideUiBtn = document.getElementById('hide-ui-btn') as HTMLButtonElement;
  const restoreUiBtn = document.getElementById('restore-ui-btn') as HTMLButtonElement;

  const modeBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-mode]'),
  );
  const lightBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-light]'),
  );
  const walkFloorBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-walk-floor]'),
  );
  const cutawayBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-cutaway]'),
  );
  const planLevelBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-plan-level]'),
  );

  const roomRail = document.getElementById('room-rail') as HTMLElement;
  const railList = document.getElementById('rail-list') as HTMLElement;
  const railCounter = document.getElementById('rail-counter');

  const plan2dOverlay = document.getElementById('plan2d-overlay') as HTMLElement;
  const plan2dStage = document.getElementById('plan2d-stage') as HTMLElement;

  const panelTour = document.getElementById('panel-tour') as HTMLElement;
  const panelWalk = document.getElementById('panel-walk') as HTMLElement;
  const panelDollhouse = document.getElementById('panel-dollhouse') as HTMLElement;

  const tourFloorLabel = document.getElementById('tour-floor-label');
  const tourVastuZone = document.getElementById('tour-vastu-zone');
  const tourSqft = document.getElementById('tour-sqft');
  const tourTitle = document.getElementById('tour-title');
  const tourSummary = document.getElementById('tour-summary');
  const tourChips = document.getElementById('tour-chips');
  const tourMainBody = document.getElementById('tour-main-body') as HTMLElement;
  const tourCollapseBtn = document.getElementById(
    'tour-collapse-btn',
  ) as HTMLButtonElement;

  const compassWidget = document.getElementById('compass-widget') as HTMLElement;
  const compassDial = document.getElementById('compass-dial') as HTMLElement;
  const vastuGrid = document.getElementById('vastu-grid') as HTMLElement;

  const prevBtn = document.getElementById('prev-stop-btn') as HTMLButtonElement;
  const nextBtn = document.getElementById('next-stop-btn') as HTMLButtonElement;
  const dollhouseResetBtn = document.getElementById(
    'dollhouse-reset-btn',
  ) as HTMLButtonElement;

  const specsBtn = document.getElementById('specs-btn') as HTMLButtonElement;
  const specsModal = document.getElementById('specs-modal') as HTMLElement;
  const specsCloseBtn = document.getElementById(
    'specs-close-btn',
  ) as HTMLButtonElement;
  const specsTbody = document.getElementById('specs-tbody') as HTMLElement;

  let currentMode: ExploreMode = 'tour';
  let currentStop = 0;
  let currentPlanLevel: PlanLevel = 'ground';
  let isUiHidden = false;
  let isTourCollapsed = false;

  // Populate Floor Directory Rail
  let lastGroup = '';
  const railButtons: HTMLButtonElement[] = [];

  for (const stop of TOUR_STOPS) {
    if (stop.group !== lastGroup) {
      lastGroup = stop.group;
      const lbl = document.createElement('div');
      lbl.className = 'rail-group-label';
      lbl.textContent = stop.group;
      railList.appendChild(lbl);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rail-item';
    btn.dataset.stopIndex = String(stop.index);
    btn.innerHTML = `<span class="rail-num">${String(stop.index + 1).padStart(2, '0')}</span><span>${stop.name}</span>`;
    btn.addEventListener('click', () => selectTourStop(stop.index));
    railList.appendChild(btn);
    railButtons.push(btn);
  }

  // Populate Vastu Compliance Grid & Area Table
  for (const v of VASTU_CHECKS) {
    const card = document.createElement('div');
    card.className = 'vastu-item';
    card.innerHTML = `
      <div class="vastu-item-top">
        <strong>${v.element}</strong>
        <span class="vastu-dir">${v.direction}</span>
      </div>
      <small>${v.detail}</small>
    `;
    vastuGrid.appendChild(card);
  }

  for (const row of AREA_SUMMARY.rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${row.label}</strong></td>
      <td>${row.dimensions}</td>
      <td>${row.areaSqft}</td>
      <td>${row.notes}</td>
    `;
    specsTbody.appendChild(tr);
  }

  function renderActivePlan(level: PlanLevel): void {
    currentPlanLevel = level;
    for (const btn of planLevelBtns) {
      btn.classList.toggle('is-active', btn.dataset.planLevel === level);
    }
    renderFloorPlanInto(plan2dStage, level, (stopIdx) => {
      setMode('tour');
      selectTourStop(stopIdx);
    });
  }

  function selectTourStop(index: number): void {
    const clamped = (index + TOUR_STOPS.length) % TOUR_STOPS.length;
    currentStop = clamped;
    const stop = TOUR_STOPS[clamped];
    stage.goToTourStop(clamped);

    if (railCounter) {
      railCounter.textContent = `${String(clamped + 1).padStart(2, '0')} / ${String(TOUR_STOPS.length).padStart(2, '0')}`;
    }
    for (const btn of railButtons) {
      btn.classList.toggle('is-active', Number(btn.dataset.stopIndex) === clamped);
    }

    if (tourFloorLabel) tourFloorLabel.textContent = stop.floorLabel;
    if (tourVastuZone) tourVastuZone.textContent = stop.vastuZone;
    if (tourSqft) tourSqft.textContent = stop.sqft;
    if (tourTitle) tourTitle.textContent = stop.name;
    if (tourSummary) tourSummary.textContent = stop.summary;
    if (tourChips) {
      tourChips.innerHTML = '';
      for (const item of stop.items) {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = item;
        tourChips.appendChild(chip);
      }
    }

    for (const btn of walkFloorBtns) {
      btn.classList.toggle('is-active', btn.dataset.walkFloor === stop.walkFloor);
    }
    for (const btn of cutawayBtns) {
      btn.classList.toggle('is-active', btn.dataset.cutaway === stop.cutaway);
    }
  }

  function syncOverlayVisibility(): void {
    topbar.hidden = isUiHidden;
    restoreUiBtn.hidden = !isUiHidden;
    compassWidget.hidden = isUiHidden || currentMode === 'plan2d';
    roomRail.hidden = isUiHidden || currentMode !== 'tour';
    plan2dOverlay.hidden = currentMode !== 'plan2d';
    bottomDock.hidden = isUiHidden || currentMode === 'plan2d';
    panelTour.hidden = currentMode !== 'tour';
    panelWalk.hidden = currentMode !== 'walk';
    panelDollhouse.hidden = currentMode !== 'dollhouse';
  }

  function setMode(next: ExploreMode): void {
    currentMode = next;
    if (next === 'plan2d' && isUiHidden) {
      isUiHidden = false;
    }
    stage.setExploreMode(next);

    for (const btn of modeBtns) {
      btn.classList.toggle('is-active', btn.dataset.mode === next);
    }
    if (next === 'plan2d') {
      renderActivePlan(currentPlanLevel);
    }
    syncOverlayVisibility();
  }

  function setUiHidden(hidden: boolean): void {
    isUiHidden = hidden;
    syncOverlayVisibility();
  }

  function setLighting(preset: LightingPreset): void {
    document.body.dataset.lighting = preset;
    stage.setLighting(preset);
    for (const btn of lightBtns) {
      btn.classList.toggle('is-active', btn.dataset.light === preset);
    }
  }

  function toggleSpecs(open: boolean): void {
    specsModal.hidden = !open;
    specsBtn.setAttribute('aria-expanded', String(open));
  }

  // Event Listeners
  for (const btn of modeBtns) {
    btn.addEventListener('click', () => {
      setMode(btn.dataset.mode as ExploreMode);
    });
  }

  for (const btn of lightBtns) {
    btn.addEventListener('click', () => {
      setLighting(btn.dataset.light as LightingPreset);
    });
  }

  for (const btn of walkFloorBtns) {
    btn.addEventListener('click', () => {
      const floor = btn.dataset.walkFloor as FloorLevelId;
      stage.setWalkFloor(floor);
      for (const b of walkFloorBtns) {
        b.classList.toggle('is-active', b.dataset.walkFloor === floor);
      }
    });
  }

  for (const btn of cutawayBtns) {
    btn.addEventListener('click', () => {
      const level = btn.dataset.cutaway as CutawayLevel;
      stage.setDollhouseCutaway(level);
      stage.resetDollhouseView();
      for (const b of cutawayBtns) {
        b.classList.toggle('is-active', b.dataset.cutaway === level);
      }
    });
  }

  for (const btn of planLevelBtns) {
    btn.addEventListener('click', () => {
      renderActivePlan(btn.dataset.planLevel as PlanLevel);
    });
  }

  prevBtn.addEventListener('click', () => selectTourStop(currentStop - 1));
  nextBtn.addEventListener('click', () => selectTourStop(currentStop + 1));
  dollhouseResetBtn.addEventListener('click', () => stage.resetDollhouseView());

  tourCollapseBtn.addEventListener('click', () => {
    isTourCollapsed = !isTourCollapsed;
    tourMainBody.hidden = isTourCollapsed;
    tourCollapseBtn.textContent = isTourCollapsed ? '+' : '−';
    tourCollapseBtn.setAttribute('aria-expanded', String(!isTourCollapsed));
  });

  hideUiBtn.addEventListener('click', () => setUiHidden(true));
  restoreUiBtn.addEventListener('click', () => setUiHidden(false));

  specsBtn.addEventListener('click', () => toggleSpecs(specsModal.hidden));
  specsCloseBtn.addEventListener('click', () => toggleSpecs(false));
  specsModal.addEventListener('click', (e) => {
    if (e.target === specsModal) toggleSpecs(false);
  });

  // On-screen Walk Pad (Turn left/right + Walk forward/backward)
  const padBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-move]'),
  );
  for (const btn of padBtns) {
    const dir = btn.dataset.move as keyof typeof stage.walkInput;
    const start = () => {
      stage.walkInput[dir] = true;
    };
    const end = () => {
      stage.walkInput[dir] = false;
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
  }

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'escape' && !specsModal.hidden) {
      toggleSpecs(false);
      return;
    }
    if (key === 'i') {
      toggleSpecs(specsModal.hidden);
      return;
    }
    if (key === 'h' && currentMode !== 'plan2d') {
      setUiHidden(!isUiHidden);
      return;
    }
    if (key === '1') setMode('tour');
    else if (key === '2') setMode('walk');
    else if (key === '3') setMode('dollhouse');
    else if (key === '4') setMode('plan2d');
    else if (currentMode === 'tour') {
      if (e.key === 'ArrowRight') selectTourStop(currentStop + 1);
      else if (e.key === 'ArrowLeft') selectTourStop(currentStop - 1);
    } else if (currentMode === 'walk') {
      if (key === 'w' || e.key === 'ArrowUp') stage.walkInput.forward = true;
      else if (key === 's' || e.key === 'ArrowDown') stage.walkInput.backward = true;
      else if (key === 'a') stage.walkInput.left = true;
      else if (key === 'd') stage.walkInput.right = true;
      else if (e.key === 'ArrowLeft') stage.walkInput.turnLeft = true;
      else if (e.key === 'ArrowRight') stage.walkInput.turnRight = true;
    }
  });

  window.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'w' || e.key === 'ArrowUp') stage.walkInput.forward = false;
    else if (key === 's' || e.key === 'ArrowDown') stage.walkInput.backward = false;
    else if (key === 'a') stage.walkInput.left = false;
    else if (key === 'd') stage.walkInput.right = false;
    else if (e.key === 'ArrowLeft') stage.walkInput.turnLeft = false;
    else if (e.key === 'ArrowRight') stage.walkInput.turnRight = false;
  });

  selectTourStop(0);
  syncOverlayVisibility();

  // Keep live rotating Vastu compass synchronized with camera heading
  let compassRaf = 0;
  const updateCompass = () => {
    if (!compassWidget.hidden) {
      compassDial.style.transform = `rotate(${stage.getNorthCompassDeg().toFixed(1)}deg)`;
    }
    compassRaf = requestAnimationFrame(updateCompass);
  };
  compassRaf = requestAnimationFrame(updateCompass);

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(compassRaf);
    stage.dispose();
  });
}

init();
