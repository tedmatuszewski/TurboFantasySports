import { defineStore } from 'pinia';
import Race from '../../models/Race';
import config from '../../config';
import supabase from '../supabase';

const table = "Races";
const tableName = "races";

function fromRow(row) {
    return new Race({
        rowKey: row.id,
        partitionKey: row.partition_key,
        timestamp: row.created_at,
        Name: row.name,
        Date: row.date,
        Lites: row.lites,
        Racerx: row.racerx
    });
}

export default defineStore(table, {
    state: () => ({
        data: [],
    }),
    getters: {
        count: (state) => {
            const uniqueKeys = new Set(state.data.map(race => race.rowKey));
            return uniqueKeys.size;
        },
    },
    actions: {
        async fillData() {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .eq('partition_key', config.partitionKey);

            if (error) {
                console.error(`${table} fillData failed:`, error);
                return this.data;
            }

            this.data = data.map(fromRow);
            this.data.sort((a, b) => new Date(a.Date) - new Date(b.Date));

            return this.data;
        },
        getRaceByKey(key) {
            return this.data.find(race => race.rowKey === key);
        },
        isNextUpcomingRace(race) {
            const now = new Date();
            const raceDate = new Date(race.Date);

            if (raceDate <= now) return false;

            const upcomingRace = this.data.filter(r => new Date(r.Date) > now)[0];

            return race.rowKey === upcomingRace.rowKey;
        },
        getNextUpcomingRaceIndex() {
            for (let i = 0; i < this.data.length; i++) {
                if (this.isNextUpcomingRace(this.data[i])) {
                    return (i + 1);
                }
            }
        },
        getNextUpcomingRace() {
            let races = this.data;

            for (let i = 0; i < races.length; i++) {
                if (this.isNextUpcomingRace(races[i])) {
                    return races[i];
                }
            }
        },
        getPreviousRace() {
            let races = this.data;
            const now = new Date();
            let previousRace = null;

            for (let i = 0; i < races.length; i++) {
                const raceDate = new Date(races[i].Date);

                if (raceDate < now) {
                    previousRace = races[i];
                } else {
                    break; // Since races are sorted by date, we can stop once we find a race in the future
                }
            }

            return previousRace;
        }
    }
});
