package com.ravikisan.platform.compose.ui.screens.pyqs

import com.ravikisan.platform.compose.MainDispatcherRule
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.pyqs.local.FakePyqBank
import com.ravikisan.platform.compose.ui.screens.pyqs.local.PyqBankSource
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class PyqsViewModelTest {
    @get:Rule val mainDispatcherRule = MainDispatcherRule()

    @Test
    fun `hub loads on open and ranks subjects like the website`() = runTest {
        val source = RecordingPyqBank()
        val vm = PyqsViewModel(source, plusSession())

        assertEquals(0, source.hubCalls)
        vm.openHub()
        advanceUntilIdle()

        assertEquals(StudyAccessLevel.PLUS, vm.hub.value.access)
        assertFalse(vm.hub.value.loading)
        assertEquals(listOf("Physics", "Chemistry"), vm.hub.value.subjects.map { it.subjectName })
        assertEquals(1, source.hubCalls)
    }

    @Test
    fun `guest sees the sign in gate without loading banks`() = runTest {
        val source = RecordingPyqBank()
        val vm = PyqsViewModel(source, FakeSessionStore())

        vm.openHub()
        advanceUntilIdle()

        assertEquals(StudyAccessLevel.GUEST, vm.hub.value.access)
        assertFalse(vm.hub.value.loading)
        assertTrue(vm.hub.value.subjects.isEmpty())
        assertEquals(0, source.hubCalls)
    }

    @Test
    fun `member sees the plus gate without loading banks`() = runTest {
        val source = RecordingPyqBank()
        val session = FakeSessionStore().apply { setUser(UserDto(tier = "member")) }
        val vm = PyqsViewModel(source, session)

        vm.openHub()
        advanceUntilIdle()

        assertEquals(StudyAccessLevel.MEMBER, vm.hub.value.access)
        assertTrue(vm.hub.value.subjects.isEmpty())
        assertEquals(0, source.hubCalls)
    }

    @Test
    fun `hub failure is retryable`() = runTest {
        val source = RecordingPyqBank().apply { hubError = RuntimeException("Network unavailable") }
        val vm = PyqsViewModel(source, plusSession())

        vm.openHub()
        advanceUntilIdle()
        assertEquals("Network unavailable", vm.hub.value.error)
        assertFalse(vm.hub.value.loading)

        source.hubError = null
        vm.openHub()
        advanceUntilIdle()
        assertNull(vm.hub.value.error)
        assertTrue(vm.hub.value.subjects.isNotEmpty())
        assertEquals(2, source.hubCalls)
    }

    @Test
    fun `subject load exposes loading then maps the known bank`() = runTest {
        val fake = FakePyqBank()
        val gate = CompletableDeferred<SubjectPyqBank?>()
        val source = RecordingPyqBank(fake).apply { bankGate = gate }
        val vm = PyqsViewModel(source, plusSession())

        vm.openSubject("class-11-notes", "physics")
        assertTrue(vm.subject.value.loading)
        assertEquals(1, source.bankCalls)

        gate.complete(fake.bank("class-11-notes", "physics"))
        advanceUntilIdle()

        assertEquals("class-11-notes", vm.subject.value.classSlug)
        assertEquals("physics", vm.subject.value.subjectSlug)
        assertFalse(vm.subject.value.loading)
        assertNotNull(vm.subject.value.bank)
        assertTrue(vm.subject.value.bank!!.pyqs.isNotEmpty())
        assertTrue(vm.subject.value.bank!!.pyqs.first().year >= vm.subject.value.bank!!.pyqs.last().year)
    }

    @Test
    fun `unknown subject shows the honest empty state`() = runTest {
        val vm = PyqsViewModel(RecordingPyqBank(), plusSession())

        vm.openSubject("class-11-notes", "nonexistent")
        advanceUntilIdle()

        assertNull(vm.subject.value.bank)
        assertEquals("nonexistent", vm.subject.value.subjectSlug)
        assertNull(vm.subject.value.error)
    }

    @Test
    fun `opening the same subject does not reload it`() = runTest {
        val source = RecordingPyqBank()
        val vm = PyqsViewModel(source, plusSession())

        vm.openSubject("class-11-notes", "physics")
        advanceUntilIdle()
        val first = vm.subject.value
        vm.openSubject("class-11-notes", "physics")
        advanceUntilIdle()

        assertEquals(first, vm.subject.value)
        assertEquals(1, source.bankCalls)
    }

    @Test
    fun `direct subject links enforce the plus gate`() = runTest {
        val source = RecordingPyqBank()
        val vm = PyqsViewModel(source, FakeSessionStore())

        vm.openSubject("class-11-notes", "physics")
        advanceUntilIdle()

        assertEquals(StudyAccessLevel.GUEST, vm.subject.value.access)
        assertNull(vm.subject.value.bank)
        assertEquals(0, source.bankCalls)
    }

    @Test
    fun `cancellation propagates without becoming an error`() = runTest {
        val source = RecordingPyqBank().apply { hubError = CancellationException("cancelled") }
        val vm = PyqsViewModel(source, plusSession())

        vm.openHub()
        advanceUntilIdle()

        assertNull(vm.hub.value.error)
    }

    @Test
    fun `closeSubject resets subject state`() = runTest {
        val vm = PyqsViewModel(RecordingPyqBank(), plusSession())
        vm.openSubject("class-11-notes", "physics")
        advanceUntilIdle()

        vm.closeSubject()

        assertNull(vm.subject.value.bank)
        assertEquals("", vm.subject.value.classSlug)
    }

    private fun plusSession() = FakeSessionStore().apply { setUser(UserDto(tier = "plus")) }
}

private class RecordingPyqBank(
    private val delegate: PyqBankSource = FakePyqBank(),
) : PyqBankSource {
    var hubCalls = 0
    var bankCalls = 0
    var hubError: Throwable? = null
    var bankGate: CompletableDeferred<SubjectPyqBank?>? = null

    override suspend fun subjects(): List<PyqSubjectSummary> {
        hubCalls++
        hubError?.let { throw it }
        return delegate.subjects()
    }

    override suspend fun bank(classSlug: String, subjectSlug: String): SubjectPyqBank? {
        bankCalls++
        bankGate?.await()
        return delegate.bank(classSlug, subjectSlug)
    }
}
