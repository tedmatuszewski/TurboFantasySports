import { defineStore } from 'pinia';
import Member from '../../models/Member';
import supabase from '../supabase';

const table = "Members";
const tableName = "members";

function normalizeEmail(email) {
    return email.trim().toLowerCase();
}

function fromRow(row) {
    return new Member({
        rowKey: row.id,
        League: row.league,
        Email: normalizeEmail(row.email),
        TeamName: row.team_name,
        DraftPosition: row.draft_position,
        IsAdmin: row.is_admin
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
        getByLeagueAndEmail2: (state) => {
            return (league, email) => state.data.find(x => x.League === league && normalizeEmail(x.Email) === normalizeEmail(email));
        },
        getAll: (state) => {
            return state.data;
        },
        get: (state) => {
            return (rowKey) => state.data.find(x => x.rowKey === rowKey);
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
        async getByEmailAndPartition(email, partition) {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .ilike('email', email.trim());

            if (error) {
                console.error(`${table} getByEmailAndPartition failed:`, error);
                return [];
            }

            const members = data.map(fromRow);
            this.data.push(...members);

            return members;
        },
        async create(entity) {
            const { data, error } = await supabase
                .from(tableName)
                .insert({
                    league: entity.League,
                    email: normalizeEmail(entity.Email),
                    team_name: entity.TeamName,
                    draft_position: entity.DraftPosition || null,
                    is_admin: entity.IsAdmin || false
                })
                .select()
                .single();

            if (error) {
                console.error(`${table} create failed:`, error);
                return null;
            }

            const member = fromRow(data);
            this.data.push(member);

            return member;
        },
        async update(member) {
            const { data, error } = await supabase
                .from(tableName)
                .update({
                    league: member.League,
                    email: normalizeEmail(member.Email),
                    team_name: member.TeamName,
                    draft_position: member.DraftPosition || null,
                    is_admin: member.IsAdmin || false
                })
                .eq('id', member.rowKey)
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
        },
        async remove(key) {
            const { error } = await supabase
                .from(tableName)
                .delete()
                .eq('id', key);

            if (error) {
                console.error(`${table} remove failed:`, error);
                return;
            }

            const index = this.data.findIndex(x => x.rowKey === key);
            if (index >= 0) {
                this.data.splice(index, 1);
            }
        }
    }
});
