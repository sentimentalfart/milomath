package com.milomath.grade6.tools

import com.milomath.grade6.curriculum.CourseCatalog
import com.milomath.grade6.curriculum.CurriculumRepository
import com.milomath.grade6.engine.SchoolDirectory
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/**
 * Opt-in exporter that serializes the verified Kotlin curriculum & local school
 * calendars into static JSON bundles for the MiloMath web app (`web/public/data/`).
 *
 * Run via:
 *   ./gradlew testDebugUnitTest "-Dmilo.exportWebData=true" --rerun-tasks
 */
class WebCurriculumExporterTest {

    @Test
    fun exportWebCurriculumIfRequested() {
        val enabled =
            System.getProperty("milo.exportWebData") == "true" ||
                System.getenv("MILO_EXPORT_WEB_DATA") == "true"
        if (!enabled) {
            return
        }

        val cwd = File(System.getProperty("user.dir") ?: ".").absoluteFile
        val repoRoot = if (File(cwd, "settings.gradle.kts").exists()) cwd else cwd.parentFile
        val dataDir = File(repoRoot, "web/public/data")
        val coursesDir = File(dataDir, "courses")
        coursesDir.mkdirs()

        val json = Json {
            encodeDefaults = true
            prettyPrint = false
        }

        val catalogJson = json.encodeToString(CourseCatalog.allCourses)
        File(dataDir, "catalog.json").writeText(catalogJson)

        val schoolsJson = json.encodeToString(SchoolDirectory.allSchools)
        File(dataDir, "schools.json").writeText(schoolsJson)

        var exportedCourses = 0
        CourseCatalog.allCourses.forEach { course ->
            val units = CurriculumRepository.getUnitsForCourse(course.id)
            assertTrue("Course ${course.id} must have units", units.isNotEmpty())
            val outFile = File(coursesDir, "${course.id}.json")
            outFile.writeText(json.encodeToString(units))
            exportedCourses += 1
        }

        assertEquals(19, exportedCourses)
        assertTrue(File(dataDir, "catalog.json").length() > 100L)
        assertTrue(File(dataDir, "schools.json").length() > 100L)
    }
}
