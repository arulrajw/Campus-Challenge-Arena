package com.campusarena.repository;

import com.campusarena.model.ChallengeOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChallengeOptionRepository extends JpaRepository<ChallengeOption, Integer> {
    List<ChallengeOption> findByChallengeId(Integer challengeId);
}
