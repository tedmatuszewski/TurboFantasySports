import { defineStore } from 'pinia';
import Result from '../../models/Result';
import supabase from '../supabase';

const table = "Results";
const tableName = "results";

function fromRow(row) {
    return new Result({
        rowKey: row.id,
        Rider: row.rider,
        Race: row.race,
        League: row.league,
        Member: row.member,
        Points: row.points,
        Place: row.place
    });
}

export default defineStore(table, {
    state: () => ({
        data: []
    }),
    getters: {
        getByLeague2: (state) => {
            return (league) => state.data.filter(x => x.League === league);
        },
        getByLeagueAndRace2: (state) => {
            return (league, race) => state.data.filter(x => x.League === league && x.Race === race);
        },
        hasResults2: (state) => {
            return (league, race) => state.data.filter(x => x.League === league && x.Race === race).length > 0;
        }
    },
    actions: {
        async fillData() {
            const { data, error } = await supabase
                .from(tableName)
                .select('*');

            if (error) {
                console.error(`${table} fillData failed:`, error);
                return this.data;
            }

            this.data = data.map(fromRow);
            return this.data;
        },
        async getByPartitionLeague(partition, league) {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .eq('league', league);

            if (error) {
                console.error(`${table} getByPartitionLeague failed:`, error);
                return [];
            }

            return data.map(fromRow);
        }
    }
});
