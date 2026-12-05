import { defineStore } from 'pinia';
import Team from '../../models/Team';
import config from '../../config';
import supabase from '../supabase';

const table = "Teams";
const tableName = "teams";

function fromRow(row) {
    return new Team({
        rowKey: row.id,
        partitionKey: row.partition_key,
        Rider: row.rider,
        League: row.league,
        Member: row.member,
        IsBench: row.is_bench
    });
}

export default defineStore(table, {
    state: () => ({
        data: [],
    }),
    getters: {
        getByLeague2: (state) => {
            return (league) => state.data.filter(x => x.League === league);
        },
        getByLeagueAndRider: (state) => {
            return (league, rider) => state.data.find(x => x.League === league && x.Rider === rider);
        },
        getOne: (state) => {
            return (rowKey) => state.data.find(x => x.rowKey === rowKey);
        },
        getByLeagueAndOwnerAndNumber2: (state) => {
            return (league, member, rider) => state.data.filter(x => x.League === league && x.Member === member && x.Rider === rider);
        },
        getByLeagueAndMember2: (state) => {
            return (league, member) => state.data.filter(x => x.League === league && x.Member === member);
        }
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
            return this.data;
        },
        async create(entity) {
            const { data, error } = await supabase
                .from(tableName)
                .insert({
                    partition_key: config.partitionKey,
                    rider: entity.Rider,
                    league: entity.League,
                    member: entity.Member,
                    is_bench: entity.IsBench || false
                })
                .select()
                .single();

            if (error) {
                console.error(`${table} create failed:`, error);
                return null;
            }

            const team = fromRow(data);
            this.data.push(team);

            return team;
        },
        async remove(key) {
            const { error } = await supabase
                .from(tableName)
                .delete()
                .eq('id', key)
                .eq('partition_key', config.partitionKey);

            if (error) {
                console.error(`${table} remove failed:`, error);
                return;
            }

            const index = this.data.findIndex(x => x.rowKey === key);
            if (index >= 0) {
                this.data.splice(index, 1);
            }
        },
        async update(team) {
            const { data, error } = await supabase
                .from(tableName)
                .update({
                    rider: team.Rider,
                    league: team.League,
                    member: team.Member,
                    is_bench: team.IsBench || false
                })
                .eq('id', team.rowKey)
                .eq('partition_key', team.partitionKey || config.partitionKey)
                .select()
                .single();

            if (error) {
                console.error(`${table} update failed:`, error);
                return null;
            }

            const updated = fromRow(data);
            const index = this.data.findIndex(x => x.rowKey === updated.rowKey);

            if (index !== -1) {
                this.data[index] = updated;
            }

            return updated;
        }
    }
});
