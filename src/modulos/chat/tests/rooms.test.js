import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  GENERAL, careerRoom, directRoom, canAccess, deliveryRooms, directPartner, parseRoom, esAutor
} from '../shared/rooms.js'

const ana = { id: 1, careerId: 10 }
const carlos = { id: 2, careerId: 20 }

test('todos pueden usar el canal general', () => {
  assert.equal(canAccess(ana, GENERAL), true)
})

test('solo los de la carrera entran a su canal', () => {
  assert.equal(canAccess(ana, careerRoom(10)), true)
  assert.equal(canAccess(carlos, careerRoom(10)), false)
})

test('el mensaje directo es el mismo sin importar el orden', () => {
  assert.equal(directRoom(2, 1), directRoom(1, 2))
})

test('solo los dos participantes ven un mensaje directo', () => {
  const room = directRoom(1, 2)
  assert.equal(canAccess(ana, room), true)
  assert.equal(canAccess(carlos, room), true)
  assert.equal(canAccess({ id: 3, careerId: 10 }, room), false)
})

test('no se permiten mensajes directos a uno mismo ni salas inventadas', () => {
  assert.equal(canAccess(ana, directRoom(1, 1)), false)
  assert.equal(canAccess(ana, 'secreta'), false)
  assert.equal(canAccess(ana, null), false)
})

test('un mensaje directo se entrega a la sala privada de cada participante', () => {
  assert.deepEqual(deliveryRooms(directRoom(1, 2)), ['user:1', 'user:2'])
  assert.deepEqual(deliveryRooms(GENERAL), [GENERAL])
})

test('una sala de carrera se entrega a su propia sala', () => {
  const room = careerRoom(10)
  assert.deepEqual(deliveryRooms(room), [room])
})

test('se obtiene el otro participante de un mensaje directo', () => {
  assert.equal(directPartner(directRoom(1, 2), 1), 2)
  assert.equal(directPartner(GENERAL, 1), null)
})

test('parseRoom rechaza o devuelve null en salas inválidas', () => {
  assert.equal(parseRoom(null), null)
  assert.equal(parseRoom(undefined), null)
  assert.equal(parseRoom(''), null)
  assert.equal(parseRoom('secreta'), null)
  assert.equal(parseRoom('dm:1:1'), null)
  assert.equal(parseRoom('career:abc'), null)
  assert.equal(parseRoom('career:'), null)
  assert.equal(parseRoom('dm:1'), null)
  assert.equal(parseRoom('GENERAL'), null)
})

test('parseRoom reconoce las salas válidas', () => {
  assert.deepEqual(parseRoom(GENERAL), { type: 'general' })
  assert.deepEqual(parseRoom(careerRoom(10)), { type: 'career', careerId: 10 })
  assert.deepEqual(parseRoom('dm:1-2'), { type: 'direct', userIds: [1, 2] })
})

test('solo el autor de un mensaje puede borrarlo', () => {
  assert.equal(esAutor(1, 1), true)
  assert.equal(esAutor('1', 1), true)
  assert.equal(esAutor(2, 1), false)
  assert.equal(esAutor(undefined, 1), false)
})
