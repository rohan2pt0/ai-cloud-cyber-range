"""The clinical table: every muscle the figure shows, as a clinician would name it. One place; the builder, the viewer and the tests read it.
Each row: id | name | group | parts (atlas names, R = right) | segments it is fastened to | origin | insertion | action | nerve (roots)
Attachments, actions and nerves are standard textbook anatomy, written in our own words."""

ROWS = """
pec_clav|Pectoralis major, clavicular head|chest|Clavicular part of R pectoralis major|clavicle thorax humerus|medial half of the clavicle, front|lateral lip of the bicipital groove|flexes and adducts the arm across the body|lateral pectoral (C5-C6)
pec_stern|Pectoralis major, sternocostal head|chest|Sternocostal part of R pectoralis major|thorax humerus|sternum and cartilages of ribs 1 to 6|lateral lip of the bicipital groove, folded behind the clavicular fibres|adducts and turns the arm in, brings a raised arm down|medial and lateral pectoral (C6-T1)
pec_abd|Pectoralis major, abdominal part|chest|Abdominal part of R pectoralis major|thorax humerus|aponeurosis of the external oblique|lateral lip of the bicipital groove, highest of the three|pulls the raised arm down|medial pectoral (C8-T1)
pec_minor|Pectoralis minor|chest|R pectoralis minor|thorax scapula|ribs 3 to 5|coracoid process|tips the scapula forward and draws it down|medial pectoral (C8-T1)
serratus|Serratus anterior|chest|R serratus anterior|thorax scapula|ribs 1 to 8, in finger-like slips|medial border of the scapula, front, most to the inferior angle|holds the scapula to the ribs, protracts it and turns it up|long thoracic (C5-C7)
delt_ant|Deltoid, clavicular part|shoulders|Clavicular part of R deltoid|clavicle scapula humerus|lateral third of the clavicle|deltoid tuberosity|flexes the arm and turns it in|axillary (C5-C6)
delt_mid|Deltoid, acromial part|shoulders|Acromial part of R deltoid|scapula humerus|acromion|deltoid tuberosity|abducts the arm|axillary (C5-C6)
delt_post|Deltoid, spinal part|shoulders|Spinal part of R deltoid|scapula humerus|spine of the scapula|deltoid tuberosity|extends the arm and turns it out|axillary (C5-C6)
supraspinatus|Supraspinatus|cuff|R supraspinatus|scapula humerus|supraspinous fossa|greater tubercle, top facet|starts abduction, centres the humeral head|suprascapular (C5-C6)
infraspinatus|Infraspinatus|cuff|R infraspinatus muscle|scapula humerus|infraspinous fossa|greater tubercle, middle facet|turns the arm out, centres the humeral head|suprascapular (C5-C6)
teres_minor|Teres minor|cuff|R teres minor|scapula humerus|lateral border of the scapula|greater tubercle, lowest facet|turns the arm out|axillary (C5-C6)
subscapularis|Subscapularis|cuff|R subscapularis|scapula humerus|subscapular fossa|lesser tubercle|turns the arm in, guards the front of the joint|subscapular (C5-C6)
teres_major|Teres major|back|R teres major|scapula humerus|inferior angle of the scapula, back|medial lip of the bicipital groove|adducts, extends and turns the arm in|lower subscapular (C5-C6)
lat|Latissimus dorsi|back|@lat|thorax lumbar pelvis scapula humerus|spines of T7 to L5 through the thoracolumbar fascia, iliac crest, ribs 9 to 12|floor of the bicipital groove, its fibres turned half round|extends, adducts and turns the arm in|thoracodorsal (C6-C8)
trap_up|Trapezius, descending part|back|Descending part of R trapezius|skull neck clavicle scapula|occiput and nuchal ligament|lateral third of the clavicle|lifts the scapula and turns it up|accessory (XI), C3-C4
trap_mid|Trapezius, transverse part|back|Transverse part of R trapezius|neck thorax scapula|spines of C7 to T3|acromion and spine of the scapula|draws the scapula back|accessory (XI), C3-C4
trap_low|Trapezius, ascending part|back|Ascending part of R trapezius|thorax scapula|spines of T3 to T12|medial end of the spine of the scapula|draws the scapula down and turns it up|accessory (XI), C3-C4
rhomboid|Rhomboid major and minor|back|R rhomboid major;R rhomboid minor|thorax neck scapula|spines of C7 to T5|medial border of the scapula|draws the scapula back and turns it down|dorsal scapular (C4-C5)
levator_scap|Levator scapulae|neck|R levator scapulae|neck scapula|transverse processes of C1 to C4|superior angle of the scapula|lifts the scapula|dorsal scapular (C3-C5)
serr_post|Serratus posterior|back|R serratus posterior superior;R serratus posterior inferior|thorax lumbar|spines of C7 to T3, and of T11 to L2|ribs 2 to 5, and 9 to 12|moves the ribs in deep breathing|intercostal nerves
biceps_long|Biceps brachii, long head|biceps|Long head of R biceps brachii|scapula humerus radius|supraglenoid tubercle, through the bicipital groove|radial tuberosity|turns the forearm up and bends the elbow|musculocutaneous (C5-C6)
biceps_short|Biceps brachii, short head|biceps|Short head of R biceps brachii|scapula humerus radius|coracoid process|radial tuberosity|bends the elbow and turns the forearm up|musculocutaneous (C5-C6)
brachialis|Brachialis|biceps|R brachialis|humerus ulna|front of the humerus, lower half|ulnar tuberosity|bends the elbow in every forearm position|musculocutaneous (C5-C6)
coracobrachialis|Coracobrachialis|biceps|R coracobrachialis|scapula humerus|coracoid process|middle of the humerus, medial side|flexes and adducts the arm|musculocutaneous (C5-C7)
triceps_long|Triceps brachii, long head|triceps|Long head of R triceps brachii|scapula humerus ulna|infraglenoid tubercle|olecranon|straightens the elbow, extends the arm|radial (C6-C8)
triceps_lat|Triceps brachii, lateral head|triceps|Lateral head of R triceps brachii|humerus ulna|back of the humerus, above the radial groove|olecranon|straightens the elbow|radial (C6-C8)
triceps_med|Triceps brachii, medial head|triceps|Medial head of R triceps brachii;R anconeus|humerus ulna|back of the humerus, below the radial groove|olecranon|straightens the elbow at every load|radial (C6-C8)
brachioradialis|Brachioradialis|forearm|R brachioradialis|humerus radius|lateral supracondylar ridge|styloid process of the radius|bends the elbow, thumb up|radial (C5-C6)
wrist_ext|Extensors of the wrist|forearm|R extensor carpi radialis longus;R extensor carpi radialis brevis;R extensor carpi ulnaris|humerus radius ulna hand|lateral supracondylar ridge and epicondyle|bases of metacarpals 2, 3 and 5|extends the wrist, steadies the grip|radial, posterior interosseous (C6-C8)
finger_ext|Extensors of the fingers|forearm|R extensor digitorum;R extensor digiti minimi;R extensor indicis;R extensor pollicis brevis;R extensor pollicis longus;R abductor pollicis longus|humerus radius ulna hand fingers|lateral epicondyle, ulna and radius|dorsal hoods of the fingers and thumb|straightens the fingers and thumb|posterior interosseous (C7-C8)
wrist_flex|Flexors of the wrist|forearm|R flexor carpi radialis;R palmaris longus;Humeral head of R flexor carpi ulnaris;Ulnar head of R flexor carpi ulnaris|humerus radius ulna hand|medial epicondyle|metacarpals 2, 3 and 5, pisiform, palmar aponeurosis|bends the wrist|median and ulnar (C6-T1)
finger_flex|Flexors of the fingers|forearm|R flexor digitorum superficialis;R flexor digitorum profundus;R flexor pollicis longus|humerus radius ulna hand fingers|medial epicondyle, ulna, radius and interosseous membrane|middle and distal phalanges|bends the fingers: the grip|median and ulnar (C7-T1)
forearm_turn|Pronators and supinator|forearm|Humeral head of R pronator teres;Ulnar head of R pronator teres;R pronator quadratus;R supinator|humerus radius ulna|epicondyles and ulna|radius|turns the forearm down and up|median and radial (C6-T1)
hand_small|Small muscles of the hand|forearm|Set of dorsal interossei of R hand;Set of palmar interossei of R hand;Set of lumbricals of R hand;R opponens pollicis;R flexor pollicis brevis;Superficial head of R flexor pollicis brevis;R abductor pollicis brevis;Abductor digiti minimi of R hand;Flexor digiti minimi brevis of R hand;Opponens digiti minimi of R hand;Oblique head of R adductor pollicis;Transverse head of R adductor pollicis|hand fingers|carpal and metacarpal bones|phalanges|fine movement of the fingers and thumb|ulnar and median (C8-T1)
scm|Sternocleidomastoid|neck|R sternocleidomastoid|thorax clavicle neck skull|manubrium and medial clavicle|mastoid process|turns the head to the other side, bends the neck|accessory (XI), C2-C3
scalenes|Scalenes|neck|R scalenus anterior;R scalenus medius;R scalenus posterior|neck thorax|transverse processes of C2 to C7|ribs 1 and 2|bends the neck, lifts the first ribs|C3-C8
neck_front|Strap muscles of the neck|neck|R sternohyoid;R omohyoid;R thyrohyoid;R mylohyoid;R digastric|thorax neck skull|sternum, scapula and mandible|hyoid bone|steadies the hyoid|ansa cervicalis (C1-C3)
neck_back|Deep extensors of the neck|neck|R semispinalis capitis;R semispinalis cervicis;R longissimus capitis;R longissimus cervicis;R iliocostalis cervicis;R splenius capitis;R splenius cervicis|thorax neck skull|spines and transverse processes of C4 to T6|occiput and upper cervical spines|holds the head up|dorsal rami
rectus_abd|Rectus abdominis, in its sheath|core|@rectus|thorax lumbar pelvis|pubic crest and symphysis|cartilages of ribs 5 to 7 and the xiphoid|bends the trunk, stops the low back from sagging|intercostal nerves T7-T12
ext_oblique|External oblique|core|@oblique|thorax lumbar pelvis|ribs 5 to 12, interlocked with serratus anterior|linea alba, pubic tubercle and iliac crest|turns and bends the trunk, resists twisting|T7-T12
linea_alba|Linea alba|core|Linea alba|thorax lumbar pelvis|xiphoid process|pubic symphysis|joins the two sides of the abdominal wall|
erector_long|Longissimus|spine|R longissimus thoracis|pelvis lumbar thorax|sacrum and lumbar transverse processes|ribs and thoracic transverse processes|holds the spine up and extends it|dorsal rami
erector_ilio|Iliocostalis|spine|R iliocostalis lumborum;R iliocostalis thoracis|pelvis lumbar thorax|iliac crest and sacrum|angles of the ribs|extends the spine and bends it sideways|dorsal rami
spinalis|Spinalis and semispinalis|spine|R spinalis thoracis;R semispinalis thoracis|lumbar thorax|spines and transverse processes|spines above|extends the spine|dorsal rami
psoas|Psoas major|hip|R psoas major|lumbar pelvis femur|bodies and transverse processes of T12 to L5|lesser trochanter|bends the hip, steadies the lumbar spine|L1-L3
iliacus|Iliacus|hip|R iliacus|pelvis femur|iliac fossa|lesser trochanter|bends the hip|femoral (L2-L3)
glut_max|Gluteus maximus|seat|R gluteus maximus|pelvis femur|ilium behind the posterior gluteal line, sacrum, sacrotuberous ligament|iliotibial tract and gluteal tuberosity|extends the hip and turns it out: rising from a squat|inferior gluteal (L5-S2)
glut_med|Gluteus medius|seat|R gluteus medius|pelvis femur|outer ilium between the gluteal lines|greater trochanter, side|abducts the hip, keeps the pelvis level on one leg|superior gluteal (L4-S1)
glut_min|Gluteus minimus|seat|R gluteus minimus|pelvis femur|outer ilium, lower|greater trochanter, front|abducts the hip and turns it in|superior gluteal (L4-S1)
hip_rot|Deep rotators of the hip|seat|R piriformis;R gemellus superior;R gemellus inferior;R obturator internus;R obturator externus;R quadratus femoris|pelvis femur|sacrum and the obturator region|greater trochanter and the crest behind it|turns the hip out, centres the femoral head|sacral plexus (L5-S2)
tfl|Tensor fasciae latae|hip|R tensor fasciae latae|pelvis femur|anterior superior iliac spine|iliotibial tract|bends and abducts the hip, tightens the tract|superior gluteal (L4-S1)
itb|Iliotibial tract|hip|R iliotibial tract|pelvis femur tibia|iliac crest, through tensor fasciae latae and gluteus maximus|Gerdy's tubercle, lateral tibia|steadies the outside of the hip and knee|
rectus_fem|Rectus femoris|thighs|R rectus femoris|pelvis femur patella tibia|anterior inferior iliac spine and the rim of the acetabulum|patella, then the tibial tuberosity|straightens the knee and bends the hip|femoral (L2-L4)
vast_lat|Vastus lateralis|thighs|R vastus lateralis|femur patella|greater trochanter and lateral linea aspera|patella, lateral border|straightens the knee|femoral (L2-L4)
vast_med|Vastus medialis|thighs|R vastus medialis|femur patella|medial linea aspera and intertrochanteric line|patella, medial border, its lowest fibres almost level|straightens the knee, holds the patella to its groove|femoral (L2-L4)
vast_int|Vastus intermedius|thighs|R vastus intermedius|femur patella|front and side of the femoral shaft|patella, deep to rectus femoris|straightens the knee|femoral (L2-L4)
sartorius|Sartorius|thighs|R sartorius|pelvis femur tibia|anterior superior iliac spine|pes anserinus, medial tibia|bends, abducts and turns out the hip, bends the knee|femoral (L2-L3)
gracilis|Gracilis|adductors|R gracilis|pelvis femur tibia|body and inferior ramus of the pubis|pes anserinus, medial tibia|adducts the hip, bends the knee|obturator (L2-L3)
add_long|Adductor longus and brevis|adductors|R adductor longus;R adductor brevis;R pectineus|pelvis femur|body and superior ramus of the pubis|linea aspera and pectineal line|adducts the hip|obturator (L2-L4)
add_mag|Adductor magnus|adductors|R adductor magnus;R adductor minimus|pelvis femur|ischiopubic ramus and ischial tuberosity|linea aspera and adductor tubercle|adducts the hip; its back part extends it from a deep squat|obturator and tibial (L2-L4)
bf_long|Biceps femoris, long head|hamstrings|Long head of R biceps femoris|pelvis femur tibia|ischial tuberosity|head of the fibula|bends the knee, extends the hip|tibial part of the sciatic (L5-S2)
bf_short|Biceps femoris, short head|hamstrings|Short head of R biceps femoris|femur tibia|lateral linea aspera|head of the fibula|bends the knee|common fibular (L5-S2)
semiten|Semitendinosus|hamstrings|R semitendinosus|pelvis femur tibia|ischial tuberosity|pes anserinus, medial tibia, by a long cord of tendon|bends the knee and turns it in, extends the hip|tibial part of the sciatic (L5-S2)
semimem|Semimembranosus|hamstrings|R semimembranosus|pelvis femur tibia|ischial tuberosity|medial tibial condyle, back|bends the knee, extends the hip|tibial part of the sciatic (L5-S2)
gastroc_med|Gastrocnemius, medial head|calves|Medial head of R gastrocnemius|femur tibia foot|medial femoral condyle, back|calcaneus by the Achilles tendon|points the foot down, bends the knee|tibial (S1-S2)
gastroc_lat|Gastrocnemius, lateral head|calves|Lateral head of R gastrocnemius|femur tibia foot|lateral femoral condyle, back|calcaneus by the Achilles tendon|points the foot down, bends the knee|tibial (S1-S2)
soleus|Soleus|calves|R soleus|tibia foot|soleal line of the tibia and head of the fibula|calcaneus by the Achilles tendon|points the foot down, holds the shin back in standing|tibial (S1-S2)
achilles|Achilles tendon|calves|R calcaneal tendon|tibia foot|gastrocnemius and soleus|calcaneal tuberosity|carries the pull of the calf to the heel|
popliteus|Popliteus and plantaris|calves|R popliteus;R plantaris|femur tibia|lateral femoral condyle|back of the tibia|unlocks the straight knee|tibial (L4-S1)
tib_ant|Tibialis anterior|shin|R tibialis anterior|tibia foot|lateral tibia, upper two thirds|medial cuneiform and first metatarsal|lifts the foot and turns its sole in|deep fibular (L4-L5)
toe_ext|Extensors of the toes|shin|R extensor digitorum longus;R extensor hallucis longus;R extensor hallucis brevis;R fibularis tertius|tibia foot toes|fibula and interosseous membrane|dorsum of the toes|lifts the toes and the foot|deep fibular (L5-S1)
fibularis|Fibularis longus and brevis|shin|R fibularis longus;R fibularis brevis|tibia foot|lateral fibula|first and fifth metatarsals|turns the sole out, holds the arch|superficial fibular (L5-S1)
deep_calf|Deep flexors of the calf|calves|R tibialis posterior;R flexor digitorum longus;R flexor hallucis longus|tibia foot toes|back of the tibia and fibula|navicular and the toes|points the foot down, holds the arch, bends the toes|tibial (L5-S2)
foot_small|Small muscles of the foot|foot|R flexor digitorum brevis;R flexor accessorius;R abductor hallucis;Abductor digiti minimi of R foot;R long plantar ligament;First lumbrical of R foot;Second lumbrical of R foot;Third lumbrical of R foot;Fourth lumbrical of R foot;Medial head of R flexor hallucis brevis;Lateral head of R flexor hallucis brevis;Oblique head of R adductor hallucis;Flexor digiti minimi brevis of R foot|foot toes|calcaneus and tarsal bones|toes|holds the arches|plantar nerves (S1-S3)
intercostals|Intercostals|spine|External intercostal muscle|thorax|the rib above|the rib below|moves the ribs in breathing|intercostal nerves
"""

KEYS = ("id", "name", "group", "parts", "segs", "origin", "insertion", "action", "nerve")
MUSCLES = [dict(zip(KEYS, line.split("|"), strict=True)) for line in ROWS.strip().splitlines()]
for m in MUSCLES:
    m["parts"], m["segs"] = m["parts"].split(";"), m["segs"].split()
BY_ID = {m["id"]: m for m in MUSCLES}
CORD = {"itb", "achilles", "linea_alba"}                      # all tendon, no belly
MIDLINE = {"linea_alba", "intercostals"}                     # one piece for both sides
