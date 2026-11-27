// Run: node --test lib/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { routeAccess } from './routes.ts'

test('only MVP URLs are served', () => {
  for (const p of ['/', '/login', '/categories/1', '/courses/1', '/mocktest/exam/1']) assert.equal(routeAccess(p), 'public', p)
  for (const p of ['/profile', '/dashboard/exams', '/dashboard/admin', '/dashboard/admin/subjects/1/edit',
    '/courses/1/subjects/full-mock/test/mock/2/result/3', '/courses/1/subjects/full-mock/test/mock/2/review/3']) {
    assert.equal(routeAccess(p), 'signed-in', p)
  }
  for (const p of ['/blogs', '/exams/x', '/faqs', '/assessments/1', '/some-school', '/some-school/login', '/library',
    '/courses/1/subjects/2', '/courses/1/subjects/2/test/practice/3/result/4', '/dashboard/parent', '/dashboard/question-bank',
    '/dashboard/admin/schools', '/dashboard/admin/blogs', '/dashboard/admin/subjects', '/api/v1/health']) {
    assert.equal(routeAccess(p), 'blocked', p)
  }
})
