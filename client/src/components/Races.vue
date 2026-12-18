<template>
    <div>
        <vueper-slides
        class="no-shadow"
        :visible-slides="3"
        slide-multiple
        :gap="3"
        :slide-ratio="1 / 4"
        :dragging-distance="200"
        :initSlide=initSlide
        :arrows="false"
        fixed-height="200px"
        :breakpoints="{ 800: { visibleSlides: 2, slideMultiple: 2 }, 600: { visibleSlides: 1, slideMultiple: 1 } }">
            <vueper-slide v-for="(race, i) in races" :key="i">
                <template #content>
                    <div class="card" style="width: 18rem;">
                        <div class="card-body">
                            <h5 class="card-title">{{ race.Name }} <span v-if="isNextUpcomingRace(race)" class="badge rounded-pill text-bg-warning">Next Race</span></h5>
                            <h6 class="card-subtitle mb-2 text-body-secondary">{{ formatDate(race.Date) }}</h6>
                            <p class="card-text">{{ race.Lites }}</p>
                            <a target="_blank" :href="getRaceLink(race)" class="card-link mr-3">Info</a>
                            <router-link v-if="showResultLink(race)" :to="{ name: 'result', params: { race: race.rowKey } }">Results</router-link>
                        </div>
                    </div>
                </template>
            </vueper-slide>
        </vueper-slides>
    </div>
</template>

<script setup>
    // https://antoniandre.github.io/vueper-slides/?ref=madewithvuejs.com
    import { computed, defineProps } from 'vue';
    import { VueperSlides, VueperSlide } from 'vueperslides'
    import 'vueperslides/dist/vueperslides.css'
    import config from '../config.json';
    import { useStorage } from '../storage/StorageContext';

    const props = defineProps({
        race: { type: String },
        league: { type: String }
    });

    const storage = useStorage();

    const leagueYear = computed(() => {
        const league = props.league ? storage.Leagues.getSingle(props.league) : null;
        return league?.Name?.match(/\b20\d{2}\b/)?.[0] ?? null;
    });

    const races = computed(() => {
        if (!leagueYear.value) return storage.Races.data;

        return storage.Races.data.filter(race =>
            String(new Date(race.Date).getUTCFullYear()) === leagueYear.value
        );
    });

    const initSlide = computed(() => {
        if (props.race !== undefined) {
            const index = races.value.findIndex(race => race.rowKey === props.race);
            return index >= 0 ? index : 0;
        }

        const index = races.value.findIndex(race => {
            const upcomingRace = races.value.find(nextRace => new Date(nextRace.Date) > new Date());
            return upcomingRace?.rowKey === race.rowKey;
        });

        return index >= 0 ? index : 0;
    });

    function isNextUpcomingRace(race) {
        const upcomingRace = races.value.find(nextRace => new Date(nextRace.Date) > new Date());
        return upcomingRace?.rowKey === race.rowKey;
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    function getRaceLink(race) {
        // https://racerxonline.com/sx/2025/daytona
        const year = new Date().getFullYear();
        return config.racerx + "/" + race.Racerx;
    }

    function showResultLink(race) {
        const now = new Date();
        const raceDate = new Date(race.Date);
        
        if (raceDate <= now) {
            return true;
        } else {
            return false;
        }
    }
</script>

<style>
.text-bg-warning {
    color: #000 !important;
    background-color: RGBA(255, 193, 7, 1) !important;
}

.vueperslides__inner {
    overflow: hidden;
}
</style>