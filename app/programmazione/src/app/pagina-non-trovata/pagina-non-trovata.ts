// pagina-non-trovata.ts
import { component, type Context, type Bound } from 'nucleo';
import view from './pagina-non-trovata.view';

export const props = {};
export const events = {};

export const state = () => ({});
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {};
export type Actions = Bound<typeof actions>;

export default component('pagina-non-trovata', { props, events, state, actions, view });
