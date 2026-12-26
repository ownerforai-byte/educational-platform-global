package com.ravikisan.platform.compose.data.repository

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.nio.file.Files

class NotesRepositoryTest {

    private fun sampleManifestJson(version: String = "aaa11111"): String = """
        {
          "schemaVersion": 1,
          "generatedAt": "2026-12-26T00:00:00.000Z",
          "chapters": [
            {
              "id": "class-11/physics/kinematics",
              "grade": 11,
              "subject": "physics",
              "chapterSlug": "kinematics",
              "title": "Kinematics",
              "path": "notes/class-11/physics/kinematics.v-$version.json",
              "version": "$version",
              "byteSize": 120,
              "topicCount": 1,
              "topics": [{"slug": "01-motion", "topicSlug": "motion", "title": "Motion"}]
            }
          ]
        }
    """.trimIndent()

    private fun sampleChapterJson(): String = """
        {
          "schemaVersion": 1,
          "id": "class-11/physics/kinematics",
          "grade": 11,
          "subject": "physics",
          "chapterSlug": "kinematics",
          "title": "Kinematics",
          "topics": [{"slug": "01-motion", "topicSlug": "motion", "title": "Motion", "notes": ["v = u + at"]}]
        }
    """.trimIndent()

    @Test
    fun `atomic chapter save rejects invalid json and preserves valid cached chapter`() {
        val dir = Files.createTempDirectory("notes-cache-test").toFile()
        try {
            val repo = NotesRepository(cacheRoot = dir, onlineProvider = { false })
            assertTrue(repo.saveManifestRawSync(sampleManifestJson(), "\"etag-1\""))
            assertTrue(repo.saveChapterRawSync("class-11/physics/kinematics", "aaa11111", sampleChapterJson()))

            // Attempt to overwrite with partial / invalid JSON — must fail and leave v1 intact.
            assertFalse(repo.saveChapterRawSync("class-11/physics/kinematics", "bbb22222", """{"broken": true"""))
            assertEquals("aaa11111", repo.getCachedChapterVersionSync("class-11/physics/kinematics"))
            assertTrue(repo.getCachedChapterJsonSync("class-11/physics/kinematics").contains("Kinematics"))
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun `offline returns cached chapter or OfflineUncached when missing`() = runTest {
        val dir = Files.createTempDirectory("notes-cache-offline").toFile()
        try {
            val repo = NotesRepository(cacheRoot = dir, onlineProvider = { false })
            repo.saveManifestRawSync(sampleManifestJson(), "\"etag-1\"")

            val miss = repo.getChapter("class-11-notes", "physics", "kinematics")
            assertTrue(miss is NotesChapterResult.OfflineUncached)

            repo.saveChapterRawSync("class-11/physics/kinematics", "aaa11111", sampleChapterJson())
            val hit = repo.getChapter("class-11-notes", "physics", "kinematics")
            assertTrue(hit is NotesChapterResult.Success)
            assertTrue((hit as NotesChapterResult.Success).fromCache)
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun `media LRU cap evicts oldest webp while keeping text chapters cached and clearAll wipes all`() {
        val dir = Files.createTempDirectory("notes-cache-lru").toFile()
        try {
            val repo = NotesRepository(
                cacheRoot = dir,
                mediaCacheCapBytes = 100L,
                onlineProvider = { false },
            )
            repo.saveChapterRawSync("class-11/physics/kinematics", "aaa11111", sampleChapterJson())
            repo.saveMediaBytesSync("media/a.webp", "image/webp", ByteArray(60) { 1 })
            Thread.sleep(10)
            repo.saveMediaBytesSync("media/b.webp", "image/webp", ByteArray(60) { 2 })

            val stats = repo.getCacheStats()
            assertEquals(1, stats.mediaCount)
            assertTrue(stats.mediaBytes <= 100L)
            assertEquals(1, stats.chapterCount)
            assertNull(repo.getCachedMediaBytesSync("media/a.webp"))
            assertNotNull(repo.getCachedMediaBytesSync("media/b.webp"))

            repo.clearCachedNotes()
            val cleared = repo.getCacheStats()
            assertEquals(0, cleared.chapterCount)
            assertEquals(0, cleared.mediaCount)
            assertEquals(0L, cleared.totalBytes)
        } finally {
            dir.deleteRecursively()
        }
    }
}
