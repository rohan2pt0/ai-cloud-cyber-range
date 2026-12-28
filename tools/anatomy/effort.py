"""Which muscles work in each move, and how hard, with the study that measured it. `at` is a share of the muscle's strongest voluntary effort (surface EMG).
Where no fitting study gave a number, the muscle is shown as working and nothing is claimed. Studies differ in people and method: read them as
"about", never as a promise about one person."""

SNARR = ("Snarr and Esco 2013, J Hum Kinet 39:75-83, 21 people", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3916913/")
KOWAL = ("Kowalski et al. 2021, Shoulder Elbow 14:326-340, 11 studies from 0.15 to 0.92", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9121296/")
LEE = ("Lee et al. 2022, BMC Sports Sci Med Rehabil 14:12, 22 people, body weight held still", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8783452/")
LOWROW = ("J Sport Rehabil 2020, low row, 0.40 to 0.60", "https://journals.sagepub.com/doi/ref/10.1177/1941738120945986")
PLANK = ("Front Physiol 2022, plank on the floor, up to 0.41", "https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2022.852094/epub")
_ = {}


def n(at, src):
    return {"at": at, "from": src[0], "url": src[1]}


EFFORT = {
    "pushup": {"pec_stern": n(0.64, SNARR), "pec_abd": n(0.64, SNARR), "pec_clav": n(0.64, SNARR), "delt_ant": n(0.59, SNARR), "triceps_lat": n(0.74, SNARR), "triceps_long": n(0.74, SNARR), "triceps_med": _,
               "serratus": n(0.50, KOWAL), "rectus_abd": _, "ext_oblique": _},
    "squat": {"vast_lat": n(0.48, LEE), "rectus_fem": n(0.37, LEE), "vast_med": _, "vast_int": _, "glut_max": _, "add_mag": _, "erector_long": _, "erector_ilio": _, "soleus": _},
    "plank": {"rectus_abd": n(0.41, PLANK), "ext_oblique": _, "serratus": _, "delt_ant": _, "glut_max": _, "rectus_fem": _},
    "row": {"lat": n(0.50, LOWROW), "trap_mid": n(0.50, LOWROW), "delt_post": n(0.50, LOWROW), "rhomboid": _, "trap_low": _, "teres_major": _, "biceps_long": _, "biceps_short": _, "brachialis": _, "brachioradialis": _},
    "press": {"pec_stern": _, "pec_clav": _, "pec_abd": _, "delt_ant": _, "triceps_lat": _, "triceps_long": _, "triceps_med": _, "serratus": _},
}  # fmt: skip
