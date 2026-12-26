package com.ravikisan.platform.compose.ui.components.common

import android.content.Context
import org.json.JSONObject

/**
 * A real-context example shown in the dictionary sheet.
 * [sentence] is genuine usage (never a template with the word pasted in);
 * [source] tells the learner where that usage comes from.
 */
data class ContextExample(
    val sentence: String,
    val source: String,
)

/**
 * Curated real-world and academic usage for the words learners look up most.
 * Ships inside the APK, so these examples appear instantly — even offline.
 */
object DictionaryContextBank {
    private val examples: Map<String, List<ContextExample>> = mapOf(
        "detection" to listOf(
            ContextExample("Early detection of a disease often makes treatment far more effective.", "Real-life use"),
            ContextExample("In Rutherford's experiment, the detection of a few alpha particles bouncing straight back revealed the tiny, dense nucleus.", "Science in context"),
        ),
        "observation" to listOf(
            ContextExample("Careful observation of the sky helped astronomers predict the eclipse.", "Real-life use"),
            ContextExample("Every scientific conclusion begins with a repeatable observation.", "Academic writing"),
        ),
        "conclusion" to listOf(
            ContextExample("The committee reached the conclusion that the bridge was unsafe.", "Real-life use"),
            ContextExample("The data did not support the conclusion drawn from the first trial.", "Academic writing"),
        ),
        "evidence" to listOf(
            ContextExample("The biopsy provided clear evidence of the infection.", "Real-life use"),
            ContextExample("The hydrogen spectrum is strong experimental evidence that atomic energy levels are quantized.", "Science in context"),
        ),
        "hypothesis" to listOf(
            ContextExample("Her hypothesis was that extra sleep would improve reaction time.", "Real-life use"),
            ContextExample("A good hypothesis must be testable and capable of being disproved.", "Academic writing"),
        ),
        "experiment" to listOf(
            ContextExample("The chemists repeated the experiment three times to confirm the result.", "Science in context"),
            ContextExample("Rutherford's alpha-particle scattering experiment overturned the plum-pudding model of the atom.", "Science in context"),
        ),
        "scattering" to listOf(
            ContextExample("Rutherford's scattering experiment established that an atom's positive charge is concentrated in a tiny nucleus.", "Science in context"),
            ContextExample("Modern particle accelerators use scattering to probe sub-nuclear structure.", "Science in context"),
        ),
        "particle" to listOf(
            ContextExample("A dust particle floating in a sunbeam becomes visible against the dark wall.", "Real-life use"),
            ContextExample("An alpha particle is a helium nucleus emitted by certain radioactive elements.", "Science in context"),
        ),
        "capacitance" to listOf(
            ContextExample("A capacitor with larger plates has a higher capacitance because it can store more charge per volt.", "Science in context"),
            ContextExample("The capacitance of a parallel-plate capacitor depends on plate area and the dielectric between them.", "Science in context"),
        ),
        "voltage" to listOf(
            ContextExample("The battery supplies a steady voltage of twelve volts to the circuit.", "Real-life use"),
            ContextExample("Current flows through a conductor when a potential difference, or voltage, is applied across it.", "Science in context"),
        ),
        "current" to listOf(
            ContextExample("An electric current passes through the filament and makes the bulb glow.", "Real-life use"),
            ContextExample("In a series circuit the same current flows through every component.", "Science in context"),
        ),
        "resistance" to listOf(
            ContextExample("A longer wire has greater resistance than a shorter wire of the same material.", "Science in context"),
            ContextExample("She showed great resistance to the idea of changing the experiment at the last minute.", "Real-life use"),
        ),
        "force" to listOf(
            ContextExample("Gravity exerts a downward force on every object near the Earth's surface.", "Science in context"),
            ContextExample("The force of the wind pushed the door shut.", "Real-life use"),
        ),
        "energy" to listOf(
            ContextExample("Solar panels convert sunlight into electrical energy for the house.", "Real-life use"),
            ContextExample("Energy cannot be created or destroyed; it only changes from one form to another.", "Science in context"),
        ),
        "momentum" to listOf(
            ContextExample("A loaded truck has more momentum than a bicycle moving at the same speed.", "Science in context"),
            ContextExample("The campaign gained momentum after the first debate.", "Real-life use"),
        ),
        "acceleration" to listOf(
            ContextExample("A car has zero acceleration when it travels at a constant speed in a straight line.", "Science in context"),
            ContextExample("The acceleration due to gravity is nearly the same for all objects in vacuum.", "Science in context"),
        ),
        "velocity" to listOf(
            ContextExample("Velocity describes both how fast an object moves and in which direction.", "Science in context"),
            ContextExample("The boat's velocity changed as the river current pushed it sideways.", "Real-life use"),
        ),
        "density" to listOf(
            ContextExample("An object floats in water when its density is lower than the density of water.", "Science in context"),
            ContextExample("The population density of the valley increased after the new road opened.", "Real-life use"),
        ),
        "pressure" to listOf(
            ContextExample("Atmospheric pressure drops as you climb to higher altitudes.", "Science in context"),
            ContextExample("The teacher put pressure on the team to finish the project on time.", "Real-life use"),
        ),
        "temperature" to listOf(
            ContextExample("The temperature of the water rose until it began to boil.", "Real-life use"),
            ContextExample("Temperature measures the average kinetic energy of the particles in a substance.", "Science in context"),
        ),
        "reflection" to listOf(
            ContextExample("The reflection of the mountains appeared clearly in the still lake.", "Real-life use"),
            ContextExample("The angle of reflection equals the angle of incidence on a plane mirror.", "Science in context"),
        ),
        "refraction" to listOf(
            ContextExample("Refraction makes a straw look bent where it enters a glass of water.", "Real-life use"),
            ContextExample("A prism separates white light into colours because each colour bends by a different amount during refraction.", "Science in context"),
        ),
        "frequency" to listOf(
            ContextExample("A high-frequency sound wave is heard as a sharper, higher pitch.", "Science in context"),
            ContextExample("The frequency of visits to the library doubled during exam season.", "Real-life use"),
        ),
        "wavelength" to listOf(
            ContextExample("Red light has a longer wavelength than blue light.", "Science in context"),
            ContextExample("Shorter wavelengths allow a microscope to resolve finer details.", "Science in context"),
        ),
        "radiation" to listOf(
            ContextExample("Earth's atmosphere absorbs much of the Sun's harmful ultraviolet radiation.", "Science in context"),
            ContextExample("The heater warms the room mainly by radiation.", "Real-life use"),
        ),
        "reaction" to listOf(
            ContextExample("Iron reacts with oxygen and moisture to form rust.", "Science in context"),
            ContextExample("Her quick reaction prevented the glass from falling off the table.", "Real-life use"),
        ),
        "oxidation" to listOf(
            ContextExample("Oxidation of food fats causes them to become rancid if left exposed to air.", "Real-life use"),
            ContextExample("In rusting, iron undergoes oxidation while oxygen is reduced.", "Science in context"),
        ),
        "catalyst" to listOf(
            ContextExample("A catalyst speeds up a reaction without being consumed by it.", "Science in context"),
            ContextExample("Enzymes act as biological catalysts in digestion.", "Science in context"),
        ),
        "equilibrium" to listOf(
            ContextExample("At equilibrium the forward and reverse reactions occur at equal rates.", "Science in context"),
            ContextExample("The market reached a fragile equilibrium between supply and demand.", "Real-life use"),
        ),
        "solution" to listOf(
            ContextExample("Salt dissolved in water forms a homogeneous solution.", "Science in context"),
            ContextExample("The committee finally found a solution that satisfied both sides.", "Real-life use"),
        ),
        "concentration" to listOf(
            ContextExample("Increasing the concentration of acid makes the reaction proceed faster.", "Science in context"),
            ContextExample("The concentration of traffic near the school rises at three in the afternoon.", "Real-life use"),
        ),
        "electron" to listOf(
            ContextExample("An electron carries a negative charge and orbits the nucleus in an atom.", "Science in context"),
            ContextExample("Metals conduct electricity because their outer electrons move freely.", "Science in context"),
        ),
        "nucleus" to listOf(
            ContextExample("Almost all the mass of an atom is concentrated in its tiny nucleus.", "Science in context"),
            ContextExample("The nucleus of a cell contains most of its genetic material.", "Science in context"),
        ),
        "isotope" to listOf(
            ContextExample("Carbon-14 is a radioactive isotope used to date ancient organic remains.", "Science in context"),
            ContextExample("Isotopes of the same element have the same number of protons but different numbers of neutrons.", "Science in context"),
        ),
        "photosynthesis" to listOf(
            ContextExample("During photosynthesis, green plants use sunlight to make glucose from carbon dioxide and water.", "Science in context"),
            ContextExample("Without photosynthesis, the food chain on Earth would collapse.", "Science in context"),
        ),
        "adaptation" to listOf(
            ContextExample("A cactus has thick stems as an adaptation for storing water in dry climates.", "Science in context"),
            ContextExample("The film is an adaptation of a famous Nepali novel.", "Real-life use"),
        ),
        "evolution" to listOf(
            ContextExample("Natural selection is one of the main mechanisms of evolution.", "Science in context"),
            ContextExample("The evolution of the bicycle changed how people commute in cities.", "Real-life use"),
        ),
        "ecosystem" to listOf(
            ContextExample("A healthy wetland ecosystem supports fish, birds and aquatic plants.", "Science in context"),
            ContextExample("Dropping a single pollutant can disturb an entire ecosystem.", "Science in context"),
        ),
        "biodiversity" to listOf(
            ContextExample("Protecting forests helps preserve biodiversity across the region.", "Science in context"),
            ContextExample("The biodiversity of coral reefs makes them among the richest habitats on Earth.", "Science in context"),
        ),
        "inference" to listOf(
            ContextExample("From the wet ground, she made the inference that it had rained overnight.", "Real-life use"),
            ContextExample("An inference should never claim more than the evidence supports.", "Academic writing"),
        ),
        "assumption" to listOf(
            ContextExample("The calculation rests on the assumption that air resistance is negligible.", "Academic writing"),
            ContextExample("Question every assumption before committing to a plan.", "Real-life use"),
        ),
        "argument" to listOf(
            ContextExample("She built a convincing argument from three independent sources.", "Academic writing"),
            ContextExample("The argument for early detection rests on clear survival data.", "Academic writing"),
        ),
        "analysis" to listOf(
            ContextExample("A careful analysis of the data revealed a seasonal pattern.", "Academic writing"),
            ContextExample("Blood tests provide a detailed analysis of the patient's condition.", "Real-life use"),
        ),
        "significance" to listOf(
            ContextExample("The discovery of penicillin had enormous significance for modern medicine.", "Real-life use"),
            ContextExample("The result is statistically significant at the five percent level.", "Academic writing"),
        ),
        "limitation" to listOf(
            ContextExample("Small sample size is the main limitation of this study.", "Academic writing"),
            ContextExample("Every model has limitations, so its predictions must be checked against reality.", "Academic writing"),
        ),
        "method" to listOf(
            ContextExample("The scientific method turns a question into a testable investigation.", "Academic writing"),
            ContextExample("A reliable method gives the same result when repeated under the same conditions.", "Academic writing"),
        ),
        "accuracy" to listOf(
            ContextExample("The accuracy of the measurement improved after the instrument was calibrated.", "Science in context"),
            ContextExample("Accuracy describes how close a reading is to the true value.", "Science in context"),
        ),
        "precision" to listOf(
            ContextExample("Repeated readings with a micrometer showed high precision.", "Science in context"),
            ContextExample("Precision is about repeatability, not necessarily correctness.", "Science in context"),
        ),
        "uncertainty" to listOf(
            ContextExample("Every experimental result carries some uncertainty from the measuring instrument.", "Science in context"),
            ContextExample("Heisenberg's uncertainty principle limits how exactly position and momentum can be known together.", "Science in context"),
        ),
        "measurement" to listOf(
            ContextExample("A measurement is only meaningful when its unit is stated.", "Science in context"),
            ContextExample("Repeating the measurement reduces the effect of random error.", "Science in context"),
        ),
        "property" to listOf(
            ContextExample("Boiling point is a physical property of a pure substance.", "Science in context"),
            ContextExample("Conductivity is the property that lets a material carry electric current.", "Science in context"),
        ),
        "mechanism" to listOf(
            ContextExample("The mechanism of enzyme action lowers the energy needed for the reaction.", "Science in context"),
            ContextExample("The lock has a simple mechanism that releases when the right key turns.", "Real-life use"),
        ),
        "phenomenon" to listOf(
            ContextExample("The aurora is a luminous phenomenon caused by charged particles meeting the atmosphere.", "Science in context"),
            ContextExample("Refraction is the phenomenon that makes a coin appear raised in a bowl of water.", "Science in context"),
        ),
        "principle" to listOf(
            ContextExample("The principle of conservation of energy applies to every isolated system.", "Science in context"),
            ContextExample("She explained the principle behind the experiment before running it.", "Academic writing"),
        ),
        "theory" to listOf(
            ContextExample("A scientific theory explains a wide range of observations and survives repeated testing.", "Science in context"),
            ContextExample("The theory of evolution explains how species change over generations.", "Science in context"),
        ),
        "model" to listOf(
            ContextExample("Bohr's model explained the hydrogen spectrum but failed for heavier atoms.", "Science in context"),
            ContextExample("The weather model predicts rainfall for the next three days.", "Real-life use"),
        ),
        "process" to listOf(
            ContextExample("Photosynthesis is the process by which plants make their own food.", "Science in context"),
            ContextExample("Applying for a passport involves a straightforward but lengthy process.", "Real-life use"),
        ),
        "factor" to listOf(
            ContextExample("Temperature is a key factor in how quickly sugar dissolves.", "Science in context"),
            ContextExample("Cost was the deciding factor in choosing the material.", "Real-life use"),
        ),
        "effect" to listOf(
            ContextExample("Heating a gas increases the effect of molecular motion on its pressure.", "Science in context"),
            ContextExample("The new timetable had a noticeable effect on attendance.", "Real-life use"),
        ),
        "cause" to listOf(
            ContextExample("Correlation alone does not prove cause.", "Academic writing"),
            ContextExample("A blocked drain was the cause of the flooding in the courtyard.", "Real-life use"),
        ),
        "quantum" to listOf(
            ContextExample("A quantum of light is called a photon.", "Science in context"),
            ContextExample("Quantum theory describes energy in discrete packets rather than a continuous flow.", "Science in context"),
        ),
        "photon" to listOf(
            ContextExample("A photon carries energy proportional to the frequency of the light.", "Science in context"),
            ContextExample("The photoelectric effect shows that light delivers energy in photons.", "Science in context"),
        ),
        "spectrum" to listOf(
            ContextExample("A prism splits sunlight into the visible spectrum of colours.", "Science in context"),
            ContextExample("The hydrogen spectrum provided crucial evidence for quantized energy levels.", "Science in context"),
        ),
        "absorption" to listOf(
            ContextExample("Dark surfaces have higher absorption of sunlight than shiny ones.", "Science in context"),
            ContextExample("The absorption of a drug into the bloodstream depends on how it is taken.", "Real-life use"),
        ),
        "emission" to listOf(
            ContextExample("The emission of light from an excited atom produces a bright spectral line.", "Science in context"),
            ContextExample("The factory agreed to cut its carbon emissions over the next five years.", "Real-life use"),
        ),
        "dielectric" to listOf(
            ContextExample("Inserting a dielectric between capacitor plates increases the capacitance.", "Science in context"),
            ContextExample("Glass and mica are common dielectrics used in electrical insulation.", "Science in context"),
        ),
        "induction" to listOf(
            ContextExample("Electromagnetic induction produces a current in a coil when the magnetic field changes.", "Science in context"),
            ContextExample("The student's induction into the debate team came after three strong performances.", "Real-life use"),
        ),
        "conductor" to listOf(
            ContextExample("Copper is an excellent conductor of electricity and heat.", "Science in context"),
            ContextExample("The orchestra's conductor raised the baton to begin the piece.", "Real-life use"),
        ),
        "insulator" to listOf(
            ContextExample("Rubber acts as an insulator and protects the wire's covering from electric shock.", "Science in context"),
            ContextExample("Thick wool is a good thermal insulator in cold weather.", "Real-life use"),
        ),
        "signal" to listOf(
            ContextExample("A weak signal from the sensor was amplified before recording.", "Science in context"),
            ContextExample("The teacher raised a hand as a signal for the class to be quiet.", "Real-life use"),
        ),
        "sensor" to listOf(
            ContextExample("A smoke sensor triggers the alarm as soon as particles enter the chamber.", "Real-life use"),
            ContextExample("The temperature sensor sends readings to the control unit every second.", "Science in context"),
        ),
        "approximate" to listOf(
            ContextExample("We can approximate the answer by rounding both measurements to two significant figures.", "Academic writing"),
            ContextExample("The approximate travel time is four hours in light traffic.", "Real-life use"),
        ),
        "constant" to listOf(
            ContextExample("The speed of light in vacuum is a fundamental physical constant.", "Science in context"),
            ContextExample("During the experiment, temperature was kept constant.", "Academic writing"),
        ),
        "variable" to listOf(
            ContextExample("In this experiment, time is the independent variable and distance is the dependent variable.", "Academic writing"),
            ContextExample("The weather is the main variable in planning the hike.", "Real-life use"),
        ),
        "proportion" to listOf(
            ContextExample("At constant temperature, the pressure of a gas is directly proportional to its density.", "Science in context"),
            ContextExample("A large proportion of the class chose physics as an elective.", "Real-life use"),
        ),
        "probability" to listOf(
            ContextExample("The probability of getting heads on a fair coin is one half.", "Science in context"),
            ContextExample("Early treatment improves the probability of a full recovery.", "Real-life use"),
        ),
        "correlation" to listOf(
            ContextExample("There is a strong correlation between hours of practice and exam scores.", "Academic writing"),
            ContextExample("A correlation between two trends does not automatically mean one causes the other.", "Academic writing"),
        ),
        "derivative" to listOf(
            ContextExample("The derivative of position with respect to time gives velocity.", "Science in context"),
            ContextExample("The sign of the derivative tells whether a function is increasing or decreasing.", "Academic writing"),
        ),
        "integral" to listOf(
            ContextExample("The area under a velocity-time curve is found using an integral.", "Science in context"),
            ContextExample("An integral adds up many small contributions to find a total.", "Academic writing"),
        ),
        "theorem" to listOf(
            ContextExample("The Pythagorean theorem relates the sides of a right-angled triangle.", "Academic writing"),
            ContextExample("Every step of the proof follows directly from the theorem.", "Academic writing"),
        ),
        "proof" to listOf(
            ContextExample("The proof begins by assuming the opposite and deriving a contradiction.", "Academic writing"),
            ContextExample("The photograph served as proof that the parcel had arrived.", "Real-life use"),
        ),
        "context" to listOf(
            ContextExample("A word's meaning often depends on the context of the sentence.", "Real-life use"),
            ContextExample("Read the passage in context before deciding what the author implies.", "Academic writing"),
        ),
        "summary" to listOf(
            ContextExample("Write a one-paragraph summary of the experiment and its conclusion.", "Academic writing"),
            ContextExample("The meeting ended with a brief summary of the decisions taken.", "Real-life use"),
        ),
        "thesis" to listOf(
            ContextExample("The essay's thesis states the central claim the writer will defend.", "Academic writing"),
            ContextExample("She submitted her thesis on the optics of thin films.", "Academic writing"),
        ),
        "classification" to listOf(
            ContextExample("Biological classification groups organisms by shared characteristics.", "Science in context"),
            ContextExample("The library uses a numerical classification system to shelve books.", "Real-life use"),
        ),
        "structure" to listOf(
            ContextExample("The crystal structure of a solid determines many of its physical properties.", "Science in context"),
            ContextExample("A clear structure makes a long answer easier to mark.", "Academic writing"),
        ),
        "system" to listOf(
            ContextExample("The solar system keeps the planets in orbit through gravity.", "Science in context"),
            ContextExample("The school installed a new system for tracking attendance.", "Real-life use"),
        ),
        "efficiency" to listOf(
            ContextExample("The efficiency of a machine is the useful output energy divided by the input energy.", "Science in context"),
            ContextExample("Insulating the roof improved the efficiency of the heating system.", "Real-life use"),
        ),
        "application" to listOf(
            ContextExample("A practical application of electromagnetism is the electric motor.", "Science in context"),
            ContextExample("The application of the new rule begins next month.", "Real-life use"),
        ),
    )

    fun forWord(word: String): List<ContextExample> =
        examples[word.trim().lowercase()].orEmpty()
}

/**
 * Reads the bundled `dictionary/notes-examples.json` index once and keeps it in
 * memory. Each word maps to [sentenceIndex, sourceIndex] pairs drawn verbatim
 * from the learner's own notes, so examples work offline and carry a real
 * citation. All file I/O must be called from a background dispatcher.
 */
object NotesExampleStore {
    private data class Index(
        val sentences: List<String>,
        val sources: List<String>,
        val words: JSONObject,
    )

    @Volatile
    private var cached: Index? = null

    fun forWord(context: Context, word: String): List<ContextExample> {
        val index = cached ?: synchronized(this) {
            cached ?: load(context).also { cached = it }
        }
        val refs = index.words.optJSONArray(word.trim().lowercase()) ?: return emptyList()
        val out = ArrayList<ContextExample>(refs.length())
        for (i in 0 until refs.length()) {
            val pair = refs.optJSONArray(i) ?: continue
            val sentence = index.sentences.getOrNull(pair.optInt(0, -1)) ?: continue
            val source = index.sources.getOrNull(pair.optInt(1, -1)) ?: continue
            out.add(ContextExample(sentence, source))
        }
        return out
    }

    private fun load(context: Context): Index = try {
        val raw = context.assets.open("dictionary/notes-examples.json")
            .bufferedReader().use { it.readText() }
        val root = JSONObject(raw)
        val sentences = root.getJSONArray("sentences").let { arr ->
            List(arr.length()) { arr.getString(it) }
        }
        val sources = root.getJSONArray("sources").let { arr ->
            List(arr.length()) { arr.getString(it) }
        }
        Index(sentences, sources, root.getJSONObject("words"))
    } catch (_: Exception) {
        Index(emptyList(), emptyList(), JSONObject())
    }
}
