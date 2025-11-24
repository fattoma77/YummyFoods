
        const API_BASE = "https://www.themealdb.com/api/json/v1/1/";
        const mealsContainer = document.getElementById('meals');
        const categoriesContainer = document.getElementById('categories');
        const resultHeading = document.getElementById('resultHeading');
        const searchInput = document.getElementById('searchInput');
        const suggestionsList = document.getElementById('suggestionsList');
        const modal = document.getElementById('mealModal');
        const modalContent = document.getElementById('modalContent');
        let debounceTimer;
        window.addEventListener('DOMContentLoaded', () => {
            fetchCategories();
            loadAllMeals();
        });
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.trim();
            clearTimeout(debounceTimer);

            if (term.length < 2) {
                closeSuggestions();
                return;
            }
            debounceTimer = setTimeout(() => {
                fetchSuggestions(term);
            }, 300);
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                closeSuggestions();
                executeSearch();
            }
        });

        async function fetchSuggestions(term) {
            try {
                const res = await fetch(`${API_BASE}search.php?s=${term}`);
                const data = await res.json();

                if (data.meals) {
                    renderSuggestions(data.meals, term);
                } else {
                    closeSuggestions();
                }
            } catch (error) {
                console.error(error);
            }
        }

        function renderSuggestions(meals, term) {
            suggestionsList.innerHTML = '';
            suggestionsList.classList.remove('hidden');

            const topMeals = meals.slice(0, 6);

            topMeals.forEach(meal => {
                const li = document.createElement('li');
                li.className = "px-5 py-3 hover:bg-orange-50 cursor-pointer border-b border-gray-100 flex items-center gap-3 transition";

                const regex = new RegExp(`(${term})`, 'gi');

                const highlightedName = meal.strMeal.replace(regex, `<span class="text-orange-600 font-bold">$1</span>`);


                li.innerHTML = `
                    <img src="${meal.strMealThumb}" class="w-10 h-10 rounded-full object-cover">
                    <p class="text-gray-400 text-sm font-medium">${highlightedName}</p>
                `;

                li.addEventListener('click', () => {
                    searchInput.value = meal.strMeal;
                    closeSuggestions();
                    getMealDetails(meal.idMeal); l
                });

                suggestionsList.appendChild(li);
            });
        }

        function closeSuggestions() {
            suggestionsList.classList.add('hidden');
            suggestionsList.innerHTML = '';
        }
        async function loadAllMeals() {
            mealsContainer.innerHTML = '<div class="col-span-full text-center py-10"><i class="fas fa-spinner fa-spin text-4xl text-orange-500"></i></div>';
            try {
                const res = await fetch(`${API_BASE}search.php?s=`);
                const data = await res.json();
                displayMeals(data.meals);
            } catch (error) {
                console.error(error);
            }
        }

        async function executeSearch() {
            const term = searchInput.value;
            closeSuggestions();

            if (!term) return loadAllMeals();

            resultHeading.innerText = `Results for "${term}"`;
            mealsContainer.innerHTML = '<div class="col-span-full text-center"><i class="fas fa-spinner fa-spin text-orange-500"></i></div>';

            try {
                const res = await fetch(`${API_BASE}search.php?s=${term}`);
                const data = await res.json();
                displayMeals(data.meals);
            } catch (error) {
                console.error(error);
            }
        }

        async function filterByCategory(cat) {
            resultHeading.innerText = `${cat} Meals`;
            mealsContainer.innerHTML = '<div class="col-span-full text-center"><i class="fas fa-spinner fa-spin text-orange-500"></i></div>';
            try {
                const res = await fetch(`${API_BASE}filter.php?c=${cat}`);
                const data = await res.json();
                displayMeals(data.meals);
            } catch (error) {
                console.error(error);
            }
        }

        async function getRandomMeal() {
            try {
                const res = await fetch(`${API_BASE}random.php`);
                const data = await res.json();
                openModal(data.meals[0]);
            } catch (error) {
                console.error(error);
            }
        }

        async function fetchCategories() {
            try {
                const res = await fetch(`${API_BASE}categories.php`);
                const data = await res.json();
                categoriesContainer.innerHTML = data.categories.map(cat => `
                    <button onclick="filterByCategory('${cat.strCategory}')" 
                        class="snap-start flex-shrink-0 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-orange-500 hover:text-orange-600 transition flex items-center gap-2 shadow-sm">
                        <img src="${cat.strCategoryThumb}" class="w-8 h-8 rounded-full bg-gray-100">
                        <span class="font-medium text-sm whitespace-nowrap">${cat.strCategory}</span>
                    </button>
                `).join('');
            } catch (error) {
                console.error(error);
            }
        }

        async function getMealDetails(id) {
            try {
                const res = await fetch(`${API_BASE}lookup.php?i=${id}`);
                const data = await res.json();
                openModal(data.meals[0]);
            } catch (error) {
                console.error(error);
            }
        }

        function displayMeals(meals) {
            if (!meals) {
                mealsContainer.innerHTML = '<p class="col-span-full text-center text-gray-500 text-lg">No meals found.</p>';
                return;
            }
            mealsContainer.innerHTML = meals.map(meal => `
                <div onclick="getMealDetails('${meal.idMeal}')" class="group bg-white rounded-2xl shadow hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-100 overflow-hidden">
                    <div class="relative h-48 overflow-hidden">
                        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="w-full h-full object-cover group-hover:scale-110 transition duration-500">
                        <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end p-4">
                            <span class="text-white font-medium text-sm"><i class="fas fa-eye mr-1"></i> View Recipe</span>
                        </div>
                    </div>
                    <div class="p-4">
                        <h3 class="font-bold text-gray-800 text-lg truncate">${meal.strMeal}</h3>
                        <p class="text-gray-500 text-sm mt-1">
                            ${meal.strArea ? `<span class="bg-orange-100 text-orange-800 px-2 py-0.5 rounded text-xs">${meal.strArea}</span>` : ''}
                            ${meal.strCategory ? `<span class="bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-xs">${meal.strCategory}</span>` : ''}
                        </p>
                    </div>
                </div>
            `).join('');
        }

        function openModal(meal) {
            let ingredients = '';
            for (let i = 1; i <= 20; i++) {
                if (meal[`strIngredient${i}`] && meal[`strIngredient${i}`].trim() !== "") {
                    ingredients += `
                        <li class="flex justify-between py-2 border-b border-gray-100">
                            <span class="text-gray-700">${meal[`strIngredient${i}`]}</span>
                            <span class="text-orange-600 font-medium">${meal[`strMeasure${i}`]}</span>
                        </li>`;
                }
            }

            modalContent.innerHTML = `
                <div class="flex flex-col md:flex-row">
                    <div class="md:w-1/2">
                        <img src="${meal.strMealThumb}" class="w-full h-64 md:h-full object-cover rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none">
                    </div>
                    <div class="md:w-1/2 p-8 overflow-y-auto max-h-[80vh]">
                        <h2 class="text-3xl font-bold text-gray-800 mb-2">${meal.strMeal}</h2>
                        <div class="flex gap-2 mb-6">
                            <span class="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-semibold">${meal.strCategory}</span>
                            <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">${meal.strArea}</span>
                        </div>
                        <h3 class="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Ingredients</h3>
                        <ul class="mb-6 text-sm">${ingredients}</ul>
                        <h3 class="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Instructions</h3>
                        <p class="text-gray-600 leading-relaxed text-sm whitespace-pre-line mb-6">${meal.strInstructions}</p>
                        ${meal.strYoutube ? `
                            <a href="${meal.strYoutube}" target="_blank" class="inline-block w-full text-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition shadow-md">
                                <i class="fab fa-youtube mr-2"></i> Watch on YouTube
                            </a>
                        ` : ''}
                    </div>
                </div>
            `;
            modal.classList.remove('hidden');
        }

        function closeModal() {
            modal.classList.add('hidden');
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
