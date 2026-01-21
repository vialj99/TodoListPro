/* ═══════════════════════════════════════════════════════════════════════════
   TODO LIST PRO - APPLICATION JAVASCRIPT
   Gestionnaire de projets avec tâches, descriptions, images et sauvegarde localStorage
   ═══════════════════════════════════════════════════════════════════════════ */

// ═══════════════════════════════════════════════════════════════════════════
// CONFIGURATION ET DONNÉES PAR DÉFAUT
// ═══════════════════════════════════════════════════════════════════════════

const STORAGE_KEY = 'todoListPro';
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

const DEFAULT_DATA = {
    projects: [
        {
            id: 'proj_1',
            name: 'Maison',
            icon: '🏠',
            color: '#3b82f6',
            tasks: [
                {
                    id: 'task_1_1',
                    text: 'Faire le ménage du salon',
                    description: 'Passer l\'aspirateur, nettoyer les vitres et dépoussiérer les meubles.',
                    image: '',
                    completed: false,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'task_1_2',
                    text: 'Réparer la fuite du robinet',
                    description: '',
                    image: '',
                    completed: true,
                    createdAt: new Date().toISOString()
                }
            ]
        },
        {
            id: 'proj_2',
            name: 'Travail',
            icon: '💼',
            color: '#8b5cf6',
            tasks: [
                {
                    id: 'task_2_1',
                    text: 'Préparer la présentation',
                    description: 'Créer les slides pour la réunion de lundi. Inclure les graphiques de performance.',
                    image: '',
                    completed: false,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'task_2_2',
                    text: 'Répondre aux emails',
                    description: '',
                    image: '',
                    completed: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'task_2_3',
                    text: 'Réunion avec l\'équipe',
                    description: '',
                    image: '',
                    completed: false,
                    createdAt: new Date().toISOString()
                }
            ]
        },
        {
            id: 'proj_3',
            name: 'Sport',
            icon: '🏃',
            color: '#10b981',
            tasks: [
                {
                    id: 'task_3_1',
                    text: 'Course de 5km',
                    description: 'Objectif : terminer en moins de 30 minutes.',
                    image: '',
                    completed: false,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'task_3_2',
                    text: 'Séance de musculation',
                    description: '',
                    image: '',
                    completed: true,
                    createdAt: new Date().toISOString()
                }
            ]
        }
    ],
    currentView: 'dashboard',
    currentProjectId: null
};

// ═══════════════════════════════════════════════════════════════════════════
// ÉTAT DE L'APPLICATION
// ═══════════════════════════════════════════════════════════════════════════

let appState = {
    projects: [],
    currentView: 'dashboard',
    currentProjectId: null,
    currentFilter: 'all',
    searchQuery: '',
    projectToDelete: null,
    editingTaskId: null,
    viewingTaskId: null,
    tempImageData: null
};

// ═══════════════════════════════════════════════════════════════════════════
// ÉLÉMENTS DU DOM
// ═══════════════════════════════════════════════════════════════════════════

const elements = {
    // Vues
    dashboardView: document.getElementById('dashboard-view'),
    projectView: document.getElementById('project-view'),

    // Dashboard
    projectsGrid: document.getElementById('projects-grid'),
    btnNewProject: document.getElementById('btn-new-project'),
    globalTotal: document.getElementById('global-total'),
    globalCompleted: document.getElementById('global-completed'),
    globalRemaining: document.getElementById('global-remaining'),
    globalPercentage: document.getElementById('global-percentage'),

    // Projet
    btnBack: document.getElementById('btn-back'),
    projectIcon: document.getElementById('project-icon'),
    projectName: document.getElementById('project-name'),
    projectStatsText: document.getElementById('project-stats-text'),
    projectPercentage: document.getElementById('project-percentage'),
    projectProgressBar: document.getElementById('project-progress-bar'),
    btnOpenAddTask: document.getElementById('btn-open-add-task'),
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    tasksList: document.getElementById('tasks-list'),
    emptyState: document.getElementById('empty-state'),
    footerStats: document.getElementById('footer-stats'),
    btnClearCompleted: document.getElementById('btn-clear-completed'),
    filterBtns: document.querySelectorAll('.filter-btn'),

    // Modal création projet
    modalOverlay: document.getElementById('modal-overlay'),
    modalCloseProject: document.getElementById('modal-close-project'),
    projectNameInput: document.getElementById('project-name-input'),
    emojiBtns: document.querySelectorAll('.emoji-btn'),
    colorBtns: document.querySelectorAll('.color-btn'),
    btnCancelModal: document.getElementById('btn-cancel-modal'),
    btnCreateProject: document.getElementById('btn-create-project'),

    // Modal suppression projet
    deleteModalOverlay: document.getElementById('delete-modal-overlay'),
    modalCloseDelete: document.getElementById('modal-close-delete'),
    deleteModalMessage: document.getElementById('delete-modal-message'),
    btnCancelDelete: document.getElementById('btn-cancel-delete'),
    btnConfirmDelete: document.getElementById('btn-confirm-delete'),

    // Modal ajout/édition tâche
    taskModalOverlay: document.getElementById('task-modal-overlay'),
    modalCloseTask: document.getElementById('modal-close-task'),
    taskModalTitle: document.getElementById('task-modal-title'),
    taskTitleInput: document.getElementById('task-title-input'),
    taskDescriptionInput: document.getElementById('task-description-input'),
    taskImageUrl: document.getElementById('task-image-url'),
    taskImageFile: document.getElementById('task-image-file'),
    btnUploadImage: document.getElementById('btn-upload-image'),
    imagePreviewContainer: document.getElementById('image-preview-container'),
    imagePreview: document.getElementById('image-preview'),
    btnRemoveImage: document.getElementById('btn-remove-image'),
    btnCancelTask: document.getElementById('btn-cancel-task'),
    btnSaveTask: document.getElementById('btn-save-task'),

    // Modal détails tâche
    detailModalOverlay: document.getElementById('detail-modal-overlay'),
    modalCloseDetail: document.getElementById('modal-close-detail'),
    detailCheckbox: document.getElementById('detail-checkbox'),
    detailModalTitle: document.getElementById('detail-modal-title'),
    detailStatus: document.getElementById('detail-status'),
    detailDescriptionSection: document.getElementById('detail-description-section'),
    detailDescription: document.getElementById('detail-description'),
    detailImageSection: document.getElementById('detail-image-section'),
    detailImage: document.getElementById('detail-image'),
    detailDate: document.getElementById('detail-date'),
    btnEditTask: document.getElementById('btn-edit-task'),
    btnDeleteTaskDetail: document.getElementById('btn-delete-task-detail')
};

// ═══════════════════════════════════════════════════════════════════════════
// UTILITAIRES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Génère un ID unique basé sur le timestamp
 */
function generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Échappe les caractères HTML pour éviter les injections XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Formate une date ISO en format lisible
 */
function formatDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Calcule les statistiques d'un projet
 */
function getProjectStats(project) {
    const total = project.tasks.length;
    const completed = project.tasks.filter(t => t.completed).length;
    const remaining = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, remaining, percentage };
}

/**
 * Calcule les statistiques globales
 */
function getGlobalStats() {
    let total = 0;
    let completed = 0;

    appState.projects.forEach(project => {
        total += project.tasks.length;
        completed += project.tasks.filter(t => t.completed).length;
    });

    const remaining = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    return { total, completed, remaining, percentage };
}

/**
 * Migre les anciennes tâches vers le nouveau format
 */
function migrateTaskData(task) {
    return {
        id: task.id,
        text: task.text,
        description: task.description || '',
        image: task.image || '',
        completed: task.completed || false,
        createdAt: task.createdAt || new Date().toISOString()
    };
}

// ═══════════════════════════════════════════════════════════════════════════
// STOCKAGE LOCAL
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Sauvegarde l'état dans localStorage
 */
function saveToStorage() {
    try {
        const dataToSave = {
            projects: appState.projects,
            currentView: appState.currentView,
            currentProjectId: appState.currentProjectId
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error);
        if (error.name === 'QuotaExceededError') {
            alert('Espace de stockage insuffisant. Essayez de supprimer des images.');
        }
    }
}

/**
 * Charge l'état depuis localStorage
 */
function loadFromStorage() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            const parsed = JSON.parse(savedData);
            // Migrer les tâches existantes vers le nouveau format
            appState.projects = (parsed.projects || []).map(project => ({
                ...project,
                tasks: project.tasks.map(migrateTaskData)
            }));
            appState.currentView = parsed.currentView || 'dashboard';
            appState.currentProjectId = parsed.currentProjectId || null;
        } else {
            // Première visite : charger les données par défaut
            appState.projects = JSON.parse(JSON.stringify(DEFAULT_DATA.projects));
            appState.currentView = 'dashboard';
            appState.currentProjectId = null;
            saveToStorage();
        }
    } catch (error) {
        console.error('Erreur lors du chargement:', error);
        appState.projects = JSON.parse(JSON.stringify(DEFAULT_DATA.projects));
        saveToStorage();
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Affiche la vue dashboard
 */
function showDashboard() {
    appState.currentView = 'dashboard';
    appState.currentProjectId = null;
    appState.searchQuery = '';

    elements.projectView.classList.remove('active');
    elements.dashboardView.classList.add('active');

    renderProjectsGrid();
    updateGlobalStats();
    saveToStorage();
}

/**
 * Affiche la vue projet
 */
function showProject(projectId) {
    const project = appState.projects.find(p => p.id === projectId);
    if (!project) return;

    appState.currentView = 'project';
    appState.currentProjectId = projectId;
    appState.currentFilter = 'all';
    appState.searchQuery = '';

    elements.dashboardView.classList.remove('active');
    elements.projectView.classList.add('active');

    // Réinitialiser la recherche et les filtres
    elements.searchInput.value = '';
    elements.searchClear.style.display = 'none';
    elements.filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === 'all');
        btn.setAttribute('aria-selected', btn.dataset.filter === 'all');
    });

    renderProject();
    saveToStorage();
}

// ═══════════════════════════════════════════════════════════════════════════
// RENDU DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Affiche la grille des projets
 */
function renderProjectsGrid() {
    if (appState.projects.length === 0) {
        elements.projectsGrid.innerHTML = `
            <div class="empty-projects">
                <span class="empty-projects-icon">📁</span>
                <p>Aucun projet pour le moment</p>
                <button class="btn btn-primary" onclick="openCreateProjectModal()">
                    <span class="btn-icon">+</span>
                    Créer mon premier projet
                </button>
            </div>
        `;
        return;
    }

    elements.projectsGrid.innerHTML = appState.projects.map(project => {
        const stats = getProjectStats(project);
        return `
            <article class="project-card" style="--project-color: ${project.color}" data-project-id="${project.id}">
                <div class="card-header">
                    <span class="card-emoji">${project.icon}</span>
                    <button
                        class="card-delete"
                        onclick="openDeleteModal('${project.id}')"
                        aria-label="Supprimer le projet ${escapeHtml(project.name)}"
                    >🗑️</button>
                </div>
                <h2 class="card-title">${escapeHtml(project.name)}</h2>
                <p class="card-stats">${stats.total} tâche${stats.total !== 1 ? 's' : ''} • ${stats.completed} terminée${stats.completed !== 1 ? 's' : ''}</p>
                <div class="card-progress">
                    <div class="card-progress-bar" style="width: ${stats.percentage}%"></div>
                </div>
                <div class="card-percentage">${stats.percentage}%</div>
                <div class="card-actions">
                    <button
                        class="btn btn-open"
                        onclick="showProject('${project.id}')"
                        style="background: ${project.color}"
                    >Ouvrir</button>
                </div>
            </article>
        `;
    }).join('');
}

/**
 * Met à jour les statistiques globales
 */
function updateGlobalStats() {
    const stats = getGlobalStats();
    elements.globalTotal.textContent = stats.total;
    elements.globalCompleted.textContent = stats.completed;
    elements.globalRemaining.textContent = stats.remaining;
    elements.globalPercentage.textContent = `${stats.percentage}%`;
}

// ═══════════════════════════════════════════════════════════════════════════
// RENDU PROJET
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Affiche le projet actuel
 */
function renderProject() {
    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (!project) return;

    const stats = getProjectStats(project);

    // Header du projet
    elements.projectIcon.textContent = project.icon;
    elements.projectName.textContent = project.name;
    elements.projectStatsText.textContent = `${stats.total} tâche${stats.total !== 1 ? 's' : ''} • ${stats.completed} terminée${stats.completed !== 1 ? 's' : ''}`;
    elements.projectPercentage.textContent = `${stats.percentage}%`;
    elements.projectProgressBar.style.width = `${stats.percentage}%`;
    elements.projectProgressBar.style.background = `linear-gradient(90deg, ${project.color}, ${project.color}dd)`;

    // Filtrer les tâches par statut
    let filteredTasks = project.tasks;
    if (appState.currentFilter === 'active') {
        filteredTasks = project.tasks.filter(t => !t.completed);
    } else if (appState.currentFilter === 'completed') {
        filteredTasks = project.tasks.filter(t => t.completed);
    }

    // Filtrer par recherche
    if (appState.searchQuery) {
        const query = appState.searchQuery.toLowerCase();
        filteredTasks = filteredTasks.filter(t =>
            t.text.toLowerCase().includes(query) ||
            (t.description && t.description.toLowerCase().includes(query))
        );
    }

    // Liste des tâches
    if (filteredTasks.length === 0) {
        elements.tasksList.innerHTML = '';
        elements.emptyState.classList.add('visible');

        // Message adapté
        if (appState.searchQuery) {
            elements.emptyState.querySelector('p').textContent = 'Aucune tâche trouvée';
            elements.emptyState.querySelector('.empty-hint').textContent = 'Essayez une autre recherche';
        } else if (appState.currentFilter === 'active') {
            elements.emptyState.querySelector('p').textContent = 'Toutes les tâches sont terminées !';
            elements.emptyState.querySelector('.empty-hint').textContent = 'Bravo, continuez comme ça !';
        } else if (appState.currentFilter === 'completed') {
            elements.emptyState.querySelector('p').textContent = 'Aucune tâche terminée';
            elements.emptyState.querySelector('.empty-hint').textContent = 'Commencez à cocher vos tâches';
        } else {
            elements.emptyState.querySelector('p').textContent = 'Aucune tâche pour le moment';
            elements.emptyState.querySelector('.empty-hint').textContent = 'Ajoutez votre première tâche ci-dessus';
        }
    } else {
        elements.emptyState.classList.remove('visible');
        elements.tasksList.innerHTML = filteredTasks.map(task => {
            const hasDescription = task.description && task.description.trim();
            const hasImage = task.image && task.image.trim();
            const indicators = [];
            if (hasDescription) indicators.push('<span class="task-indicator" title="Description">📝</span>');
            if (hasImage) indicators.push('<span class="task-indicator" title="Image">🖼️</span>');

            return `
                <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                    <div
                        class="task-checkbox ${task.completed ? 'checked' : ''}"
                        onclick="event.stopPropagation(); toggleTask('${task.id}')"
                        role="checkbox"
                        aria-checked="${task.completed}"
                        tabindex="0"
                        aria-label="${task.completed ? 'Marquer comme active' : 'Marquer comme terminée'}"
                    ></div>
                    <div class="task-content" onclick="openDetailModal('${task.id}')">
                        <span class="task-text">${escapeHtml(task.text)}</span>
                        ${indicators.length > 0 ? `<div class="task-indicators">${indicators.join('')}</div>` : ''}
                    </div>
                    <div class="task-actions">
                        <button
                            class="task-btn edit"
                            onclick="event.stopPropagation(); openEditTaskModal('${task.id}')"
                            aria-label="Modifier la tâche"
                        >✏️</button>
                        <button
                            class="task-btn delete"
                            onclick="event.stopPropagation(); deleteTask('${task.id}')"
                            aria-label="Supprimer la tâche"
                        >🗑️</button>
                    </div>
                </li>
            `;
        }).join('');
    }

    // Footer
    const remaining = project.tasks.filter(t => !t.completed).length;
    elements.footerStats.textContent = `${remaining} tâche${remaining !== 1 ? 's' : ''} restante${remaining !== 1 ? 's' : ''}`;

    // Bouton effacer terminées
    const hasCompleted = project.tasks.some(t => t.completed);
    elements.btnClearCompleted.disabled = !hasCompleted;
    elements.btnClearCompleted.style.display = hasCompleted ? 'block' : 'none';
}

// ═══════════════════════════════════════════════════════════════════════════
// RECHERCHE
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Gère la recherche en temps réel
 */
function handleSearch() {
    appState.searchQuery = elements.searchInput.value.trim();
    elements.searchClear.style.display = appState.searchQuery ? 'block' : 'none';
    renderProject();
}

/**
 * Efface la recherche
 */
function clearSearch() {
    elements.searchInput.value = '';
    appState.searchQuery = '';
    elements.searchClear.style.display = 'none';
    renderProject();
    elements.searchInput.focus();
}

// ═══════════════════════════════════════════════════════════════════════════
// GESTION DES PROJETS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Ouvre la modal de création de projet
 */
function openCreateProjectModal() {
    elements.projectNameInput.value = '';

    // Réinitialiser les sélections
    elements.emojiBtns.forEach((btn, index) => {
        btn.classList.toggle('selected', index === 0);
        btn.setAttribute('aria-checked', index === 0);
    });

    elements.colorBtns.forEach((btn, index) => {
        btn.classList.toggle('selected', index === 0);
        btn.setAttribute('aria-checked', index === 0);
    });

    elements.modalOverlay.classList.add('active');
    setTimeout(() => elements.projectNameInput.focus(), 100);
}

/**
 * Ferme la modal de création
 */
function closeCreateProjectModal() {
    elements.modalOverlay.classList.remove('active');
}

/**
 * Crée un nouveau projet
 */
function createProject() {
    const name = elements.projectNameInput.value.trim();

    if (!name) {
        elements.projectNameInput.focus();
        elements.projectNameInput.classList.add('error');
        setTimeout(() => {
            elements.projectNameInput.classList.remove('error');
        }, 2000);
        return;
    }

    const selectedEmoji = document.querySelector('.emoji-btn.selected');
    const selectedColor = document.querySelector('.color-btn.selected');

    const newProject = {
        id: generateId('proj'),
        name: name,
        icon: selectedEmoji ? selectedEmoji.dataset.emoji : '📁',
        color: selectedColor ? selectedColor.dataset.color : '#3b82f6',
        tasks: []
    };

    appState.projects.push(newProject);
    saveToStorage();

    closeCreateProjectModal();
    renderProjectsGrid();
    updateGlobalStats();
}

/**
 * Ouvre la modal de suppression
 */
function openDeleteModal(projectId) {
    const project = appState.projects.find(p => p.id === projectId);
    if (!project) return;

    appState.projectToDelete = projectId;
    elements.deleteModalMessage.textContent = `Voulez-vous vraiment supprimer le projet "${project.name}" ? Cette action est irréversible et supprimera toutes les tâches associées.`;
    elements.deleteModalOverlay.classList.add('active');
}

/**
 * Ferme la modal de suppression
 */
function closeDeleteModal() {
    appState.projectToDelete = null;
    elements.deleteModalOverlay.classList.remove('active');
}

/**
 * Supprime un projet
 */
function deleteProject() {
    if (!appState.projectToDelete) return;

    appState.projects = appState.projects.filter(p => p.id !== appState.projectToDelete);
    saveToStorage();

    closeDeleteModal();
    renderProjectsGrid();
    updateGlobalStats();
}

// ═══════════════════════════════════════════════════════════════════════════
// GESTION DES TÂCHES - MODAL AJOUT/ÉDITION
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Ouvre la modal pour ajouter une tâche
 */
function openAddTaskModal() {
    appState.editingTaskId = null;
    appState.tempImageData = null;

    elements.taskModalTitle.textContent = 'Nouvelle tâche';
    elements.taskTitleInput.value = '';
    elements.taskDescriptionInput.value = '';
    elements.taskImageUrl.value = '';
    elements.taskImageFile.value = '';
    elements.imagePreviewContainer.style.display = 'none';
    elements.imagePreview.src = '';

    elements.taskModalOverlay.classList.add('active');
    setTimeout(() => elements.taskTitleInput.focus(), 100);
}

/**
 * Ouvre la modal pour éditer une tâche
 */
function openEditTaskModal(taskId) {
    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (!project) return;

    const task = project.tasks.find(t => t.id === taskId);
    if (!task) return;

    appState.editingTaskId = taskId;
    appState.tempImageData = task.image || null;

    elements.taskModalTitle.textContent = 'Modifier la tâche';
    elements.taskTitleInput.value = task.text;
    elements.taskDescriptionInput.value = task.description || '';

    // Gérer l'image
    if (task.image) {
        if (task.image.startsWith('data:')) {
            elements.taskImageUrl.value = '';
            elements.imagePreview.src = task.image;
        } else {
            elements.taskImageUrl.value = task.image;
            elements.imagePreview.src = task.image;
        }
        elements.imagePreviewContainer.style.display = 'block';
    } else {
        elements.taskImageUrl.value = '';
        elements.imagePreviewContainer.style.display = 'none';
        elements.imagePreview.src = '';
    }

    elements.taskImageFile.value = '';

    // Fermer la modal détails si ouverte
    closeDetailModal();

    elements.taskModalOverlay.classList.add('active');
    setTimeout(() => elements.taskTitleInput.focus(), 100);
}

/**
 * Ferme la modal d'ajout/édition de tâche
 */
function closeTaskModal() {
    elements.taskModalOverlay.classList.remove('active');
    appState.editingTaskId = null;
    appState.tempImageData = null;
}

/**
 * Sauvegarde une tâche (création ou modification)
 */
function saveTask() {
    const title = elements.taskTitleInput.value.trim();

    if (!title) {
        elements.taskTitleInput.focus();
        elements.taskTitleInput.classList.add('error');
        setTimeout(() => {
            elements.taskTitleInput.classList.remove('error');
        }, 2000);
        return;
    }

    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (!project) return;

    const description = elements.taskDescriptionInput.value.trim();
    const imageUrl = elements.taskImageUrl.value.trim();

    // Déterminer l'image à utiliser
    let finalImage = '';
    if (appState.tempImageData) {
        finalImage = appState.tempImageData;
    } else if (imageUrl) {
        finalImage = imageUrl;
    }

    if (appState.editingTaskId) {
        // Mode édition
        const task = project.tasks.find(t => t.id === appState.editingTaskId);
        if (task) {
            task.text = title;
            task.description = description;
            task.image = finalImage;
        }
    } else {
        // Mode création
        const newTask = {
            id: generateId('task'),
            text: title,
            description: description,
            image: finalImage,
            completed: false,
            createdAt: new Date().toISOString()
        };
        project.tasks.unshift(newTask);
    }

    saveToStorage();
    closeTaskModal();
    renderProject();
    updateGlobalStats();
}

/**
 * Gère l'upload d'image
 */
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Vérifier la taille
    if (file.size > MAX_IMAGE_SIZE) {
        alert('L\'image est trop grande. Taille maximale : 2 MB');
        event.target.value = '';
        return;
    }

    // Vérifier le type
    if (!file.type.match(/^image\/(png|jpeg|jpg|gif)$/)) {
        alert('Format non supporté. Utilisez PNG, JPG ou GIF.');
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        appState.tempImageData = e.target.result;
        elements.imagePreview.src = e.target.result;
        elements.imagePreviewContainer.style.display = 'block';
        elements.taskImageUrl.value = '';
    };
    reader.readAsDataURL(file);
}

/**
 * Gère le changement d'URL d'image
 */
function handleImageUrlChange() {
    const url = elements.taskImageUrl.value.trim();
    if (url) {
        appState.tempImageData = null;
        elements.imagePreview.src = url;
        elements.imagePreviewContainer.style.display = 'block';
        elements.taskImageFile.value = '';
    } else if (!appState.tempImageData) {
        elements.imagePreviewContainer.style.display = 'none';
    }
}

/**
 * Supprime l'image de la tâche
 */
function removeTaskImage() {
    appState.tempImageData = null;
    elements.imagePreview.src = '';
    elements.imagePreviewContainer.style.display = 'none';
    elements.taskImageUrl.value = '';
    elements.taskImageFile.value = '';
}

// ═══════════════════════════════════════════════════════════════════════════
// GESTION DES TÂCHES - MODAL DÉTAILS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Ouvre la modal de détails d'une tâche
 */
function openDetailModal(taskId) {
    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (!project) return;

    const task = project.tasks.find(t => t.id === taskId);
    if (!task) return;

    appState.viewingTaskId = taskId;

    // Titre et checkbox
    elements.detailModalTitle.textContent = task.text;
    elements.detailModalTitle.classList.toggle('completed', task.completed);
    elements.detailCheckbox.classList.toggle('checked', task.completed);

    // Statut
    if (task.completed) {
        elements.detailStatus.innerHTML = '<span class="status-badge completed">Terminée</span>';
    } else {
        elements.detailStatus.innerHTML = '<span class="status-badge active">Active</span>';
    }

    // Description
    if (task.description && task.description.trim()) {
        elements.detailDescriptionSection.style.display = 'block';
        elements.detailDescription.textContent = task.description;
    } else {
        elements.detailDescriptionSection.style.display = 'none';
    }

    // Image
    if (task.image && task.image.trim()) {
        elements.detailImageSection.style.display = 'block';
        elements.detailImage.src = task.image;
    } else {
        elements.detailImageSection.style.display = 'none';
    }

    // Date
    elements.detailDate.textContent = `Créée le ${formatDate(task.createdAt)}`;

    elements.detailModalOverlay.classList.add('active');
}

/**
 * Ferme la modal de détails
 */
function closeDetailModal() {
    elements.detailModalOverlay.classList.remove('active');
    appState.viewingTaskId = null;
}

/**
 * Toggle tâche depuis la modal détails
 */
function toggleTaskFromDetail() {
    if (!appState.viewingTaskId) return;

    toggleTask(appState.viewingTaskId);

    // Mettre à jour la modal
    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (project) {
        const task = project.tasks.find(t => t.id === appState.viewingTaskId);
        if (task) {
            elements.detailModalTitle.classList.toggle('completed', task.completed);
            elements.detailCheckbox.classList.toggle('checked', task.completed);

            if (task.completed) {
                elements.detailStatus.innerHTML = '<span class="status-badge completed">Terminée</span>';
            } else {
                elements.detailStatus.innerHTML = '<span class="status-badge active">Active</span>';
            }
        }
    }
}

/**
 * Supprime la tâche depuis la modal détails
 */
function deleteTaskFromDetail() {
    if (!appState.viewingTaskId) return;

    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
        deleteTask(appState.viewingTaskId);
        closeDetailModal();
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// GESTION DES TÂCHES - ACTIONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Bascule l'état d'une tâche (terminée/active)
 */
function toggleTask(taskId) {
    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (!project) return;

    const task = project.tasks.find(t => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    saveToStorage();

    renderProject();
    updateGlobalStats();
}

/**
 * Supprime une tâche
 */
function deleteTask(taskId) {
    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (!project) return;

    project.tasks = project.tasks.filter(t => t.id !== taskId);
    saveToStorage();

    renderProject();
    updateGlobalStats();
}

/**
 * Efface toutes les tâches terminées
 */
function clearCompletedTasks() {
    const project = appState.projects.find(p => p.id === appState.currentProjectId);
    if (!project) return;

    project.tasks = project.tasks.filter(t => !t.completed);
    saveToStorage();

    renderProject();
    updateGlobalStats();
}

/**
 * Filtre les tâches
 */
function setFilter(filter) {
    appState.currentFilter = filter;

    elements.filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
        btn.setAttribute('aria-selected', btn.dataset.filter === filter);
    });

    renderProject();
}

// ═══════════════════════════════════════════════════════════════════════════
// ÉVÉNEMENTS
// ═══════════════════════════════════════════════════════════════════════════

function initEventListeners() {
    // Navigation
    elements.btnBack.addEventListener('click', showDashboard);
    elements.btnNewProject.addEventListener('click', openCreateProjectModal);

    // Recherche
    elements.searchInput.addEventListener('input', handleSearch);
    elements.searchClear.addEventListener('click', clearSearch);

    // Modal création projet
    elements.modalCloseProject.addEventListener('click', closeCreateProjectModal);
    elements.btnCancelModal.addEventListener('click', closeCreateProjectModal);
    elements.btnCreateProject.addEventListener('click', createProject);

    elements.modalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.modalOverlay) {
            closeCreateProjectModal();
        }
    });

    // Emoji picker
    elements.emojiBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.emojiBtns.forEach(b => {
                b.classList.remove('selected');
                b.setAttribute('aria-checked', 'false');
            });
            btn.classList.add('selected');
            btn.setAttribute('aria-checked', 'true');
        });
    });

    // Color picker
    elements.colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.colorBtns.forEach(b => {
                b.classList.remove('selected');
                b.setAttribute('aria-checked', 'false');
            });
            btn.classList.add('selected');
            btn.setAttribute('aria-checked', 'true');
        });
    });

    // Validation création projet avec Enter
    elements.projectNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            createProject();
        }
    });

    // Modal suppression projet
    elements.modalCloseDelete.addEventListener('click', closeDeleteModal);
    elements.btnCancelDelete.addEventListener('click', closeDeleteModal);
    elements.btnConfirmDelete.addEventListener('click', deleteProject);

    elements.deleteModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.deleteModalOverlay) {
            closeDeleteModal();
        }
    });

    // Modal ajout/édition tâche
    elements.btnOpenAddTask.addEventListener('click', openAddTaskModal);
    elements.modalCloseTask.addEventListener('click', closeTaskModal);
    elements.btnCancelTask.addEventListener('click', closeTaskModal);
    elements.btnSaveTask.addEventListener('click', saveTask);

    elements.taskModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.taskModalOverlay) {
            closeTaskModal();
        }
    });

    // Validation titre tâche avec Enter (pas dans textarea)
    elements.taskTitleInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveTask();
        }
    });

    // Upload image
    elements.btnUploadImage.addEventListener('click', () => {
        elements.taskImageFile.click();
    });
    elements.taskImageFile.addEventListener('change', handleImageUpload);
    elements.taskImageUrl.addEventListener('change', handleImageUrlChange);
    elements.taskImageUrl.addEventListener('blur', handleImageUrlChange);
    elements.btnRemoveImage.addEventListener('click', removeTaskImage);

    // Modal détails tâche
    elements.modalCloseDetail.addEventListener('click', closeDetailModal);
    elements.detailCheckbox.addEventListener('click', toggleTaskFromDetail);
    elements.btnEditTask.addEventListener('click', () => {
        if (appState.viewingTaskId) {
            openEditTaskModal(appState.viewingTaskId);
        }
    });
    elements.btnDeleteTaskDetail.addEventListener('click', deleteTaskFromDetail);

    elements.detailModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.detailModalOverlay) {
            closeDetailModal();
        }
    });

    // Keyboard pour detail checkbox
    elements.detailCheckbox.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleTaskFromDetail();
        }
    });

    // Effacer terminées
    elements.btnClearCompleted.addEventListener('click', clearCompletedTasks);

    // Filtres
    elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setFilter(btn.dataset.filter);
        });
    });

    // Gestion du clavier pour les checkboxes dans la liste
    document.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            if (e.target.classList.contains('task-checkbox')) {
                e.preventDefault();
                const taskItem = e.target.closest('.task-item');
                if (taskItem) {
                    const taskId = taskItem.dataset.taskId;
                    toggleTask(taskId);
                }
            }
        }
    });

    // Fermer les modals avec Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (elements.taskModalOverlay.classList.contains('active')) {
                closeTaskModal();
            } else if (elements.detailModalOverlay.classList.contains('active')) {
                closeDetailModal();
            } else if (elements.modalOverlay.classList.contains('active')) {
                closeCreateProjectModal();
            } else if (elements.deleteModalOverlay.classList.contains('active')) {
                closeDeleteModal();
            }
        }
    });

    // Gestion de l'historique du navigateur (bouton retour)
    window.addEventListener('popstate', () => {
        if (appState.currentView === 'project') {
            showDashboard();
        }
    });

    // Double-clic pour éditer une tâche
    document.addEventListener('dblclick', (e) => {
        const taskContent = e.target.closest('.task-content');
        if (taskContent) {
            const taskItem = taskContent.closest('.task-item');
            if (taskItem) {
                const taskId = taskItem.dataset.taskId;
                openEditTaskModal(taskId);
            }
        }
    });
}

// ═══════════════════════════════════════════════════════════════════════════
// INITIALISATION
// ═══════════════════════════════════════════════════════════════════════════

function init() {
    // Charger les données
    loadFromStorage();

    // Initialiser les événements
    initEventListeners();

    // Afficher la vue appropriée
    if (appState.currentView === 'project' && appState.currentProjectId) {
        const project = appState.projects.find(p => p.id === appState.currentProjectId);
        if (project) {
            showProject(appState.currentProjectId);
        } else {
            showDashboard();
        }
    } else {
        showDashboard();
    }
}

// Démarrer l'application quand le DOM est prêt
document.addEventListener('DOMContentLoaded', init);

// Exposer les fonctions globales nécessaires pour les onclick inline
window.showProject = showProject;
window.openDeleteModal = openDeleteModal;
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.openCreateProjectModal = openCreateProjectModal;
window.openDetailModal = openDetailModal;
window.openEditTaskModal = openEditTaskModal;
