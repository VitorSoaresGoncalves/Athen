{
	"tables": [
		{
			"name": "announcements",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "room_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "author_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "content",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "CONTENT_STATUS",
					"size": "",
					"isArray": false,
					"default": "published",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "announcements_room_idx",
					"unique": false,
					"fields": [
						"room_id",
						"created_at"
					]
				}
			]
		},
		{
			"name": "answers",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "attempt_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "question_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "submitted",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "is_correct",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Set by finalize_attempt() via grade_answer(). Client-submitted values are overwritten."
				},
				{
					"name": "xp_earned",
					"type": "NUMERIC",
					"size": "12,4",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "answers_attempt_id_question_id_key",
					"unique": true,
					"fields": [
						"attempt_id",
						"question_id"
					]
				},
				{
					"name": "answers_attempt_idx",
					"unique": false,
					"fields": [
						"attempt_id"
					]
				},
				{
					"name": "answers_question_idx",
					"unique": false,
					"fields": [
						"question_id"
					]
				}
			]
		},
		{
			"name": "attempts",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "lesson_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "room_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "When set, the attempt is a ROOM-context attempt: it updates room_members internal metrics ONLY and never touches profiles.xp_global."
				},
				{
					"name": "started_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "finished_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "xp_earned",
					"type": "NUMERIC",
					"size": "12,4",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Server-computed by finalize_attempt(). The client never sends a trusted XP value."
				},
				{
					"name": "correct_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "total_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "attempts_lesson_idx",
					"unique": false,
					"fields": [
						"lesson_id"
					]
				},
				{
					"name": "attempts_room_idx",
					"unique": false,
					"fields": [
						"room_id"
					]
				},
				{
					"name": "attempts_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "auth.audit_log_entries",
			"comment": "Auth: Audit trail for user actions.",
			"fields": [
				{
					"name": "instance_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "payload",
					"type": "JSON",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "ip_address",
					"type": "VARCHAR",
					"size": "64",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "audit_logs_instance_id_idx",
					"unique": false,
					"fields": [
						"instance_id"
					]
				}
			]
		},
		{
			"name": "auth.custom_oauth_providers",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "provider_type",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "identifier",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_secret",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "acceptable_client_ids",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "scopes",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "pkce_enabled",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "true",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "attribute_mapping",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "authorization_params",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "enabled",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "true",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_optional",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "issuer",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "discovery_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "skip_nonce_check",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "cached_discovery",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "discovery_cached_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "authorization_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "token_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "userinfo_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "jwks_uri",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "custom_claims_allowlist",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_auth_method",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "client_secret",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_assertion_audience",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "custom_oauth_providers_created_at_idx",
					"unique": false,
					"fields": [
						"created_at"
					]
				},
				{
					"name": "custom_oauth_providers_enabled_idx",
					"unique": false,
					"fields": [
						"enabled"
					]
				},
				{
					"name": "custom_oauth_providers_identifier_idx",
					"unique": false,
					"fields": [
						"identifier"
					]
				},
				{
					"name": "custom_oauth_providers_provider_type_idx",
					"unique": false,
					"fields": [
						"provider_type"
					]
				}
			]
		},
		{
			"name": "auth.flow_state",
			"comment": "Stores metadata for all OAuth/SSO login flows",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "auth_code",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code_challenge_method",
					"type": "AUTH.CODE_CHALLENGE_METHOD",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code_challenge",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "provider_type",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "provider_access_token",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "provider_refresh_token",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "authentication_method",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "auth_code_issued_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "invite_token",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "referrer",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "oauth_client_state_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "linking_target_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_optional",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "flow_state_created_at_idx",
					"unique": false,
					"fields": [
						"created_at"
					]
				},
				{
					"name": "idx_auth_code",
					"unique": false,
					"fields": [
						"auth_code"
					]
				},
				{
					"name": "idx_user_id_auth_method",
					"unique": false,
					"fields": [
						"user_id",
						"authentication_method"
					]
				}
			]
		},
		{
			"name": "auth.identities",
			"comment": "Auth: Stores identities associated to a user.",
			"fields": [
				{
					"name": "provider_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "identity_data",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "provider",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_sign_in_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "lower((identity_data ->> 'email'::text))",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Auth: Email is a generated column that references the optional email property in the identity_data"
				},
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "identities_email_idx",
					"unique": false,
					"fields": [
						"email"
					]
				},
				{
					"name": "identities_provider_id_provider_unique",
					"unique": true,
					"fields": [
						"provider_id",
						"provider"
					]
				},
				{
					"name": "identities_user_id_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "auth.instances",
			"comment": "Auth: Manages users across multiple sites.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "uuid",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "raw_base_config",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "auth.mfa_amr_claims",
			"comment": "auth: stores authenticator method reference claims for multi factor authentication",
			"fields": [
				{
					"name": "session_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "authentication_method",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "mfa_amr_claims_session_id_authentication_method_pkey",
					"unique": true,
					"fields": [
						"session_id",
						"authentication_method"
					]
				}
			]
		},
		{
			"name": "auth.mfa_challenges",
			"comment": "auth: stores metadata about challenge requests made",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "factor_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "verified_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "ip_address",
					"type": "INET",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "otp_code",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "web_authn_session_data",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "mfa_challenge_created_at_idx",
					"unique": false,
					"fields": [
						"created_at"
					]
				}
			]
		},
		{
			"name": "auth.mfa_factors",
			"comment": "auth: stores metadata about factors",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "friendly_name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "factor_type",
					"type": "AUTH.FACTOR_TYPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "AUTH.FACTOR_STATUS",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "secret",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "phone",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_challenged_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "web_authn_credential",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "web_authn_aaguid",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_webauthn_challenge_data",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Stores the latest WebAuthn challenge data including attestation/assertion for customer verification"
				}
			],
			"indices": [
				{
					"name": "factor_id_created_at_idx",
					"unique": false,
					"fields": [
						"user_id",
						"created_at"
					]
				},
				{
					"name": "mfa_factors_user_id_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				},
				{
					"name": "unique_phone_factor_per_user",
					"unique": true,
					"fields": [
						"user_id",
						"phone"
					]
				}
			]
		},
		{
			"name": "auth.mfa_recovery_code_sets",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "mfa_factor_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "failed_verification_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "verification_locked_until",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "auth.mfa_recovery_codes",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "mfa_recovery_code_set_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code_hash",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "consumed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "mfa_recovery_codes_set_id_idx",
					"unique": false,
					"fields": [
						"mfa_recovery_code_set_id"
					]
				}
			]
		},
		{
			"name": "auth.oauth_authorizations",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "authorization_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "redirect_uri",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "scope",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "state",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "resource",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code_challenge",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code_challenge_method",
					"type": "AUTH.CODE_CHALLENGE_METHOD",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "response_type",
					"type": "AUTH.OAUTH_RESPONSE_TYPE",
					"size": "",
					"isArray": false,
					"default": "code",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "AUTH.OAUTH_AUTHORIZATION_STATUS",
					"size": "",
					"isArray": false,
					"default": "pending",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "authorization_code",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "expires_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "(now() + '00:03:00'::interval)",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "approved_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "nonce",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "auth.oauth_client_states",
			"comment": "Stores OAuth states for third-party provider authentication flows where Supabase acts as the OAuth client.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "provider_type",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code_verifier",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "idx_oauth_client_states_created_at",
					"unique": false,
					"fields": [
						"created_at"
					]
				}
			]
		},
		{
			"name": "auth.oauth_clients",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_secret_hash",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "registration_type",
					"type": "AUTH.OAUTH_REGISTRATION_TYPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "redirect_uris",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "grant_types",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_uri",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "logo_uri",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "deleted_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_type",
					"type": "AUTH.OAUTH_CLIENT_TYPE",
					"size": "",
					"isArray": false,
					"default": "confidential",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "token_endpoint_auth_method",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "oauth_clients_deleted_at_idx",
					"unique": false,
					"fields": [
						"deleted_at"
					]
				}
			]
		},
		{
			"name": "auth.oauth_consents",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "client_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "scopes",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "granted_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "revoked_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "oauth_consents_user_client_unique",
					"unique": true,
					"fields": [
						"user_id",
						"client_id"
					]
				},
				{
					"name": "oauth_consents_user_order_idx",
					"unique": false,
					"fields": [
						"user_id",
						"granted_at"
					]
				}
			]
		},
		{
			"name": "auth.one_time_tokens",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "token_type",
					"type": "AUTH.ONE_TIME_TOKEN_TYPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "token_hash",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "relates_to",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "expires_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "link_token_hash",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "one_time_tokens_link_token_hash_hash_idx",
					"unique": false,
					"fields": [
						"link_token_hash"
					]
				},
				{
					"name": "one_time_tokens_relates_to_hash_idx",
					"unique": false,
					"fields": [
						"relates_to"
					]
				},
				{
					"name": "one_time_tokens_token_hash_hash_idx",
					"unique": false,
					"fields": [
						"token_hash"
					]
				},
				{
					"name": "one_time_tokens_user_id_token_type_key",
					"unique": true,
					"fields": [
						"user_id",
						"token_type"
					]
				}
			]
		},
		{
			"name": "auth.refresh_tokens",
			"comment": "Auth: Store of tokens used to refresh JWT tokens once they expire.",
			"fields": [
				{
					"name": "instance_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "id",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": true,
					"comment": ""
				},
				{
					"name": "token",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "revoked",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "parent",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "session_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "refresh_tokens_instance_id_idx",
					"unique": false,
					"fields": [
						"instance_id"
					]
				},
				{
					"name": "refresh_tokens_instance_id_user_id_idx",
					"unique": false,
					"fields": [
						"instance_id",
						"user_id"
					]
				},
				{
					"name": "refresh_tokens_parent_idx",
					"unique": false,
					"fields": [
						"parent"
					]
				},
				{
					"name": "refresh_tokens_session_id_revoked_idx",
					"unique": false,
					"fields": [
						"session_id",
						"revoked"
					]
				},
				{
					"name": "refresh_tokens_updated_at_idx",
					"unique": false,
					"fields": [
						"updated_at"
					]
				}
			]
		},
		{
			"name": "auth.saml_providers",
			"comment": "Auth: Manages SAML Identity Provider connections.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sso_provider_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "entity_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "metadata_xml",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "metadata_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "attribute_mapping",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name_id_format",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "dedicated_scope",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "saml_providers_sso_provider_id_idx",
					"unique": false,
					"fields": [
						"sso_provider_id"
					]
				}
			]
		},
		{
			"name": "auth.saml_relay_states",
			"comment": "Auth: Contains SAML Relay State information for each Service Provider initiated login.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sso_provider_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "request_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "for_email",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "redirect_to",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "flow_state_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "saml_relay_states_created_at_idx",
					"unique": false,
					"fields": [
						"created_at"
					]
				},
				{
					"name": "saml_relay_states_for_email_idx",
					"unique": false,
					"fields": [
						"for_email"
					]
				},
				{
					"name": "saml_relay_states_sso_provider_id_idx",
					"unique": false,
					"fields": [
						"sso_provider_id"
					]
				}
			]
		},
		{
			"name": "auth.schema_migrations",
			"comment": "Auth: Manages updates to the auth system.",
			"fields": [
				{
					"name": "version",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "auth.scim_tokens",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sso_provider_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "token_hash",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "prefix",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "expires_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "revoked_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_used_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "scim_tokens_expires_at_idx",
					"unique": false,
					"fields": [
						"expires_at"
					]
				},
				{
					"name": "scim_tokens_revoked_at_idx",
					"unique": false,
					"fields": [
						"revoked_at"
					]
				},
				{
					"name": "scim_tokens_sso_provider_id_idx",
					"unique": false,
					"fields": [
						"sso_provider_id"
					]
				}
			]
		},
		{
			"name": "auth.scim_users",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sso_provider_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "resource",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "lower((resource ->> 'userName'::text))",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "external_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "(resource ->> 'externalId'::text)",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "active",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "COALESCE(((resource ->> 'active'::text))::boolean, true)",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "deleted_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "scim_users_deleted_at_idx",
					"unique": false,
					"fields": [
						"deleted_at"
					]
				},
				{
					"name": "scim_users_sso_provider_id_idx",
					"unique": false,
					"fields": [
						"sso_provider_id"
					]
				},
				{
					"name": "scim_users_user_id_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "auth.sessions",
			"comment": "Auth: Stores session data associated to a user.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "factor_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "aal",
					"type": "AUTH.AAL_LEVEL",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "not_after",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Auth: Not after is a nullable column that contains a timestamp after which the session should be regarded as expired."
				},
				{
					"name": "refreshed_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_agent",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "ip",
					"type": "INET",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "tag",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "oauth_client_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "refresh_token_hmac_key",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Holds a HMAC-SHA256 key used to sign refresh tokens for this session."
				},
				{
					"name": "refresh_token_counter",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Holds the ID (counter) of the last issued refresh token."
				},
				{
					"name": "scopes",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "sessions_not_after_idx",
					"unique": false,
					"fields": [
						"not_after"
					]
				},
				{
					"name": "sessions_oauth_client_id_idx",
					"unique": false,
					"fields": [
						"oauth_client_id"
					]
				},
				{
					"name": "sessions_user_id_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				},
				{
					"name": "user_id_created_at_idx",
					"unique": false,
					"fields": [
						"user_id",
						"created_at"
					]
				}
			]
		},
		{
			"name": "auth.sso_domains",
			"comment": "Auth: Manages SSO email address domain mapping to an SSO Identity Provider.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sso_provider_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "domain",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "sso_domains_sso_provider_id_idx",
					"unique": false,
					"fields": [
						"sso_provider_id"
					]
				}
			]
		},
		{
			"name": "auth.sso_providers",
			"comment": "Auth: Manages SSO identity provider information; see saml_providers for SAML.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "resource_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Auth: Uniquely identifies a SSO provider according to a user-chosen resource ID (case insensitive), useful in infrastructure as code."
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "disabled",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "sso_providers_resource_id_pattern_idx",
					"unique": false,
					"fields": [
						"resource_id"
					]
				}
			]
		},
		{
			"name": "auth.users",
			"comment": "Auth: Stores user login data within a secure schema.",
			"fields": [
				{
					"name": "instance_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "aud",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "role",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "encrypted_password",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_confirmed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "invited_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "confirmation_token",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "confirmation_sent_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "recovery_token",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "recovery_sent_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_change_token_new",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_change",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_change_sent_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_sign_in_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "raw_app_meta_data",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "raw_user_meta_data",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "is_super_admin",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "phone",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "NULL",
					"primary": false,
					"unique": true,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "phone_confirmed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "phone_change",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "phone_change_token",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "phone_change_sent_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "confirmed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "LEAST(email_confirmed_at, phone_confirmed_at)",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_change_token_current",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "email_change_confirm_status",
					"type": "SMALLINT",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "banned_until",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "reauthentication_token",
					"type": "VARCHAR",
					"size": "255",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "reauthentication_sent_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "is_sso_user",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Auth: Set this column to true when the account comes from SSO. These accounts can have duplicate emails."
				},
				{
					"name": "deleted_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "is_anonymous",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "idx_users_created_at_desc",
					"unique": false,
					"fields": [
						"created_at"
					]
				},
				{
					"name": "idx_users_email",
					"unique": false,
					"fields": [
						"email"
					]
				},
				{
					"name": "idx_users_last_sign_in_at_desc",
					"unique": false,
					"fields": [
						"last_sign_in_at"
					]
				},
				{
					"name": "users_instance_id_idx",
					"unique": false,
					"fields": [
						"instance_id"
					]
				},
				{
					"name": "users_is_anonymous_idx",
					"unique": false,
					"fields": [
						"is_anonymous"
					]
				}
			]
		},
		{
			"name": "auth.webauthn_challenges",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "challenge_type",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "session_data",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "expires_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "webauthn_challenges_expires_at_idx",
					"unique": false,
					"fields": [
						"expires_at"
					]
				},
				{
					"name": "webauthn_challenges_user_id_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "auth.webauthn_credentials",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "credential_id",
					"type": "BYTEA",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "public_key",
					"type": "BYTEA",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "attestation_type",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "aaguid",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sign_count",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "transports",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "[]",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "backup_eligible",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "backed_up",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "friendly_name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_used_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "webauthn_credentials_user_id_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "comments",
			"comment": "Comments attached to a course or lesson. Optional parent_id for threaded replies.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "author_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "lesson_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "parent_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "content",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "CONTENT_STATUS",
					"size": "",
					"isArray": false,
					"default": "published",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "comments_course_idx",
					"unique": false,
					"fields": [
						"course_id"
					]
				},
				{
					"name": "comments_lesson_idx",
					"unique": false,
					"fields": [
						"lesson_id"
					]
				},
				{
					"name": "comments_parent_idx",
					"unique": false,
					"fields": [
						"parent_id"
					]
				}
			]
		},
		{
			"name": "completions",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "lesson_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "context",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Derived by finalize_attempt from attempt.room_id: 'room' when a room attempt, else 'course'."
				},
				{
					"name": "attempt_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "completed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "room_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "completions_lesson_idx",
					"unique": false,
					"fields": [
						"lesson_id"
					]
				},
				{
					"name": "completions_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				},
				{
					"name": "completions_user_lesson_context_room_key",
					"unique": true,
					"fields": [
						"user_id",
						"lesson_id",
						"context",
						"room_id"
					]
				}
			]
		},
		{
			"name": "course_review_items",
			"comment": "",
			"fields": [
				{
					"name": "session_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "question_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "ordinal",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "module_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "module_title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "lesson_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "type",
					"type": "QUESTION_TYPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "prompt",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "config",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "explanation",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "submitted",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "is_correct",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "answered_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "course_review_items_session_id_ordinal_key",
					"unique": true,
					"fields": [
						"session_id",
						"ordinal"
					]
				}
			]
		},
		{
			"name": "course_review_occurrences",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "period_index",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "due_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "expires_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "selection_state",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "no_candidates",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "assigned_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bonus_xp",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sample_percent",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "20",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "target_percent",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "70",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "delivery_state",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "not_applicable",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "notification_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "notified_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_delivery_error",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "reward_session_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "rewarded_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "xp_event_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "course_review_occurrences_id_user_id_course_id_key",
					"unique": true,
					"fields": [
						"id",
						"user_id",
						"course_id"
					]
				},
				{
					"name": "course_review_occurrences_user_id_period_index_key",
					"unique": true,
					"fields": [
						"user_id",
						"period_index"
					]
				}
			]
		},
		{
			"name": "course_review_schedules",
			"comment": "",
			"fields": [
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "anchor_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "anchor_source",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "first_course_completed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "course_review_sessions",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "request_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "mode",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "occurrence_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "expires_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bonus_xp",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "sample_percent",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "20",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "target_percent",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "70",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "started_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "clock_timestamp()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "finished_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "correct_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "total_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "approved",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bonus_earned",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bonus_outcome",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "xp_event_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "course_review_sessions_id_occurrence_id_key",
					"unique": true,
					"fields": [
						"id",
						"occurrence_id"
					]
				},
				{
					"name": "course_review_sessions_resume_idx",
					"unique": false,
					"fields": [
						"user_id",
						"occurrence_id",
						"started_at",
						"id"
					]
				},
				{
					"name": "course_review_sessions_user_id_request_id_key",
					"unique": true,
					"fields": [
						"user_id",
						"request_id"
					]
				}
			]
		},
		{
			"name": "course_tag_migration_log",
			"comment": "",
			"fields": [
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "old_tags",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "new_tags",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "migrated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "course_tags",
			"comment": "",
			"fields": [
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "label",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "position",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "courses",
			"comment": "A course owned by its creator. Only published + public courses are discoverable by other authenticated users (enforced by RLS).",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "creator_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "slug",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "description",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "category",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "tags",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "cover_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "COURSE_STATUS",
					"size": "",
					"isArray": false,
					"default": "draft",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "visibility",
					"type": "COURSE_VISIBILITY",
					"size": "",
					"isArray": false,
					"default": "public",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "published_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Timestamp the course first became published. Set by set_course_published_at(). Used by RLS write policies to distinguish modules/lessons/questions created AFTER publication (editable additions) from pre-existing, immutable content. NULL for courses that have never been published."
				},
				{
					"name": "duration_minutes",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Duração estimada do curso em minutos, calculada pelo servidor: aulas*8 + módulos*2. Não editar pelo cliente."
				}
			],
			"indices": [
				{
					"name": "courses_creator_idx",
					"unique": false,
					"fields": [
						"creator_id"
					]
				},
				{
					"name": "courses_status_visibility_idx",
					"unique": false,
					"fields": [
						"status",
						"visibility"
					]
				}
			]
		},
		{
			"name": "cron.job",
			"comment": "",
			"fields": [
				{
					"name": "jobid",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": true,
					"comment": ""
				},
				{
					"name": "schedule",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "command",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "nodename",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "localhost",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "nodeport",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "inet_server_port()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "database",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "current_database()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "username",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "CURRENT_USER",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "active",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "true",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "jobname",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "jobname_username_uniq",
					"unique": true,
					"fields": [
						"jobname",
						"username"
					]
				}
			]
		},
		{
			"name": "cron.job_run_details",
			"comment": "",
			"fields": [
				{
					"name": "jobid",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "runid",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": true,
					"comment": ""
				},
				{
					"name": "job_pid",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "database",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "username",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "command",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "return_message",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "start_time",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "end_time",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "enrollments",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "ENROLLMENT_STATUS",
					"size": "",
					"isArray": false,
					"default": "active",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "progress",
					"type": "NUMERIC",
					"size": "5,2",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "enrollments_course_created_idx",
					"unique": false,
					"fields": [
						"course_id",
						"created_at"
					]
				},
				{
					"name": "enrollments_course_idx",
					"unique": false,
					"fields": [
						"course_id"
					]
				},
				{
					"name": "enrollments_user_id_course_id_key",
					"unique": true,
					"fields": [
						"user_id",
						"course_id"
					]
				},
				{
					"name": "enrollments_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "friendships",
			"comment": "Directed friend request. The requester creates; the addressee responds (accept/decline). Uniqueness is enforced per unordered pair by friendships_pair_uidx.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "requester_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "addressee_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "FRIENDSHIP_STATUS",
					"size": "",
					"isArray": false,
					"default": "pending",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "responded_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "friendships_addressee_idx",
					"unique": false,
					"fields": [
						"addressee_id"
					]
				},
				{
					"name": "friendships_requester_idx",
					"unique": false,
					"fields": [
						"requester_id"
					]
				}
			]
		},
		{
			"name": "league_entries",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "season_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "group_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "tier",
					"type": "SMALLINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "entry_kind",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "joined_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "final_score",
					"type": "NUMERIC",
					"size": "12,4",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "final_position",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "group_size",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "movement",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "tier_after",
					"type": "SMALLINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "closed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "league_entries_group_idx",
					"unique": false,
					"fields": [
						"group_id"
					]
				},
				{
					"name": "league_entries_season_id_user_id_key",
					"unique": true,
					"fields": [
						"season_id",
						"user_id"
					]
				},
				{
					"name": "league_entries_user_idx",
					"unique": false,
					"fields": [
						"user_id",
						"season_id"
					]
				}
			]
		},
		{
			"name": "league_groups",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "season_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "tier",
					"type": "SMALLINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "group_number",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "late",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "league_groups_season_id_tier_group_number_key",
					"unique": true,
					"fields": [
						"season_id",
						"tier",
						"group_number"
					]
				}
			]
		},
		{
			"name": "league_seasons",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "starts_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "ends_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "open",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "seed",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "md5(((random())::text || (clock_timestamp())::text))",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "closed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "league_seasons_status_idx",
					"unique": false,
					"fields": [
						"status",
						"ends_at"
					]
				}
			]
		},
		{
			"name": "lessons",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "module_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "content",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "position",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "CONTENT_STATUS",
					"size": "",
					"isArray": false,
					"default": "draft",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "lessons_module_idx",
					"unique": false,
					"fields": [
						"module_id",
						"position"
					]
				}
			]
		},
		{
			"name": "medals",
			"comment": "System medal catalog. Fixed set: first_lesson, on_fire, bookworm, owl. No weekly or educator-created medals.",
			"fields": [
				{
					"name": "code",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "description",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "icon",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "mission_assignments",
			"comment": "Atribuição de uma ocorrência a um usuário, com progresso. Adesão automática pela elegibilidade (Q020). granted evita conceder o bônus duas vezes; a concessão é feita em fatia posterior.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "occurrence_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "progress",
					"type": "NUMERIC",
					"size": "5,2",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "current_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "completed",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "completed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "granted",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "mission_assignments_occurrence_id_user_id_key",
					"unique": true,
					"fields": [
						"occurrence_id",
						"user_id"
					]
				},
				{
					"name": "mission_assignments_occurrence_idx",
					"unique": false,
					"fields": [
						"occurrence_id"
					]
				},
				{
					"name": "mission_assignments_user_idx",
					"unique": false,
					"fields": [
						"user_id",
						"completed"
					]
				}
			]
		},
		{
			"name": "mission_definitions",
			"comment": "Catálogo determinístico de missões globais/diárias de curso da plataforma (Q016/Q119/Q136). Compartilhado por todos os elegíveis, sem sorteio individual. course_daily é um molde instanciado por curso em mission_occurrences.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "scope",
					"type": "MISSION_SCOPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "objective",
					"type": "MISSION_OBJECTIVE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "description",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "target",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Meta da missão. Variantes de meta inviável (Q018/Q136) são materializadas na ocorrência, não aqui."
				},
				{
					"name": "reward_xp",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Bônus concedido ao cumprir (origem mission_bonus no livro de XP). Não pontua a temporada (Q102)."
				},
				{
					"name": "display_order",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "active",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "true",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "mission_definitions_scope_idx",
					"unique": false,
					"fields": [
						"scope",
						"active",
						"display_order"
					]
				}
			]
		},
		{
			"name": "mission_occurrences",
			"comment": "Instância de uma definição em um período [period_start, period_end). Uma por período para globais; uma por (curso, dia) para course_daily. target/reward_xp congelados na materialização (regra publicada imutável).",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "definition_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "scope",
					"type": "MISSION_SCOPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "objective",
					"type": "MISSION_OBJECTIVE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Curso da diária de curso (course_daily). NULL para missões globais, que contam atividade de qualquer curso/sala (Q017)."
				},
				{
					"name": "target",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "reward_xp",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "period_start",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "period_end",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "mission_occurrences_course_idx",
					"unique": false,
					"fields": [
						"course_id",
						"period_start"
					]
				},
				{
					"name": "mission_occurrences_period_idx",
					"unique": false,
					"fields": [
						"scope",
						"period_start",
						"period_end"
					]
				}
			]
		},
		{
			"name": "mission_progress",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "mission_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "progress",
					"type": "NUMERIC",
					"size": "5,2",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "completed",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "mission_progress_mission_id_user_id_key",
					"unique": true,
					"fields": [
						"mission_id",
						"user_id"
					]
				},
				{
					"name": "mission_progress_mission_idx",
					"unique": false,
					"fields": [
						"mission_id"
					]
				},
				{
					"name": "mission_progress_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "missions",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "room_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "author_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "description",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "deadline",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "reward_xp",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "min_correct",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "CONTENT_STATUS",
					"size": "",
					"isArray": false,
					"default": "published",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "missions_room_idx",
					"unique": false,
					"fields": [
						"room_id"
					]
				}
			]
		},
		{
			"name": "modules",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "description",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "position",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "color",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "icon",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "📘",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Ícone do módulo (emoji ou texto curto). Exibido na trilha do Dashboard."
				}
			],
			"indices": [
				{
					"name": "modules_course_idx",
					"unique": false,
					"fields": [
						"course_id",
						"position"
					]
				}
			]
		},
		{
			"name": "net._http_response",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status_code",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "content_type",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "headers",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "content",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "timed_out",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "error_msg",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "_http_response_created_idx",
					"unique": false,
					"fields": [
						"created"
					]
				}
			]
		},
		{
			"name": "net.http_request_queue",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": true,
					"comment": ""
				},
				{
					"name": "method",
					"type": "HTTP_METHOD",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "headers",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "body",
					"type": "BYTEA",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "timeout_milliseconds",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "notebook_pages",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "notebook_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "content",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "position",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "notebook_pages_notebook_idx",
					"unique": false,
					"fields": [
						"notebook_id",
						"position"
					]
				}
			]
		},
		{
			"name": "notebooks",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "notebooks_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "notifications",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "recipient_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "type",
					"type": "NOTIFICATION_TYPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "title",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "message",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "reference_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Optional id of the referenced entity (friendship, room, mission, course) depending on type."
				},
				{
					"name": "is_read",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "notifications_recipient_idx",
					"unique": false,
					"fields": [
						"recipient_id",
						"is_read",
						"created_at"
					]
				}
			]
		},
		{
			"name": "profiles",
			"comment": "User profile mirrored from auth.users. Server-authoritative gamification fields: xp_global, level, streak_count, last_study_date.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "username",
					"type": "CITEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "display_name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "role",
					"type": "USER_ROLE",
					"size": "",
					"isArray": false,
					"default": "student",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Immutable by the owner once set at signup. Only admin via service role may change it."
				},
				{
					"name": "bio",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "avatar_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "banner_url",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "xp_global",
					"type": "NUMERIC",
					"size": "12,4",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "level",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "1",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "streak_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_study_date",
					"type": "DATE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "account_status",
					"type": "ACCOUNT_STATUS",
					"size": "",
					"isArray": false,
					"default": "active",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "notification_preferences",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Per-type notification toggles: {\"pedido_amizade\": true, ...}. Missing key = enabled."
				}
			],
			"indices": [
				{
					"name": "profiles_username_idx",
					"unique": false,
					"fields": [
						"username"
					]
				},
				{
					"name": "profiles_xp_global_idx",
					"unique": false,
					"fields": [
						"xp_global"
					]
				}
			]
		},
		{
			"name": "questions",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "lesson_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "type",
					"type": "QUESTION_TYPE",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "prompt",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "position",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "config",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Per-type answer configuration. See table-level comment / 0010 grade_answer for the jsonb shape of each question_type."
				},
				{
					"name": "xp_value",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Base XP for a correct answer. Defaults from xp_from_question(type): match 2, multiple_choice 4, fill_blank 6, sum_alternatives 8."
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "explanation",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Explicação opcional mostrada depois que o usuário responde. NULL quando não há."
				}
			],
			"indices": [
				{
					"name": "questions_lesson_idx",
					"unique": false,
					"fields": [
						"lesson_id",
						"position"
					]
				}
			]
		},
		{
			"name": "realtime.messages",
			"comment": "",
			"fields": [
				{
					"name": "topic",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "extension",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "payload",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "event",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "private",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "timezone('utc'::text, clock_timestamp())",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "inserted_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "timezone('utc'::text, clock_timestamp())",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "binary_payload",
					"type": "BYTEA",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "skip_broadcast",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "expires_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "realtime.schema_migrations",
			"comment": "",
			"fields": [
				{
					"name": "version",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "inserted_at",
					"type": "TIMESTAMP",
					"size": "0",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "realtime.subscription",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": true,
					"comment": ""
				},
				{
					"name": "subscription_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "entity",
					"type": "REGCLASS",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "filters",
					"type": "USER_DEFINED_FILTER",
					"size": "",
					"isArray": true,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "claims",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "claims_role",
					"type": "REGROLE",
					"size": "",
					"isArray": false,
					"default": "realtime.to_regrole((claims ->> 'role'::text))",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "timezone('utc'::text, now())",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "action_filter",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "*",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "selected_columns",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "ix_realtime_subscription_entity",
					"unique": false,
					"fields": [
						"entity"
					]
				}
			]
		},
		{
			"name": "reviews",
			"comment": "One rating (0..5) per user per course. Readable by authenticated users for published courses.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "rating",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "comment",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "CONTENT_STATUS",
					"size": "",
					"isArray": false,
					"default": "published",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "reviews_course_idx",
					"unique": false,
					"fields": [
						"course_id"
					]
				},
				{
					"name": "reviews_user_id_course_id_key",
					"unique": true,
					"fields": [
						"user_id",
						"course_id"
					]
				}
			]
		},
		{
			"name": "room_members",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "room_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "ROOM_MEMBER_STATUS",
					"size": "",
					"isArray": false,
					"default": "active",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "joined_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "removed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "xp_internal",
					"type": "NUMERIC",
					"size": "12,4",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "XP earned inside this room only. Updated by finalize_attempt for room-context attempts. Never added to profiles.xp_global."
				},
				{
					"name": "progress",
					"type": "NUMERIC",
					"size": "5,2",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "pac_internal",
					"type": "NUMERIC",
					"size": "5,2",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "room_members_room_id_user_id_key",
					"unique": true,
					"fields": [
						"room_id",
						"user_id"
					]
				},
				{
					"name": "room_members_room_idx",
					"unique": false,
					"fields": [
						"room_id"
					]
				},
				{
					"name": "room_members_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "rooms",
			"comment": "A sala owned by an educator. Members join with a valid active access_code via join_room(). Room metrics never touch global XP.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "educator_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "access_code",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "code_active",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "true",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "pac_visibility",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "members",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "rooms_course_idx",
					"unique": false,
					"fields": [
						"course_id"
					]
				},
				{
					"name": "rooms_educator_idx",
					"unique": false,
					"fields": [
						"educator_id"
					]
				}
			]
		},
		{
			"name": "season_entries",
			"comment": "Inscrição de um usuário numa temporada. category/group congelados na formação (Q104); season_xp é o XP competitivo (learning_base/course na janela, Q102); result_category é a categoria após os cortes (Q105/Q143), base da categoria inicial da próxima temporada. identity_hidden preserva a linha competitiva sem identidade exposta (Q070).",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "season_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "group_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "category",
					"type": "SEASON_CATEGORY",
					"size": "",
					"isArray": false,
					"default": "bronze",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Categoria competitiva da temporada, congelada. Primeira participação começa em bronze (Q139); demais herdam a result_category anterior."
				},
				{
					"name": "season_xp",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "final_rank",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "result_category",
					"type": "SEASON_CATEGORY",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "identity_hidden",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "joined_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "entry_kind",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Origem da inscrição: snapshot (atividade na semana anterior) ou late. NULL para legado sem informação confiável."
				}
			],
			"indices": [
				{
					"name": "season_entries_group_idx",
					"unique": false,
					"fields": [
						"group_id"
					]
				},
				{
					"name": "season_entries_season_id_user_id_key",
					"unique": true,
					"fields": [
						"season_id",
						"user_id"
					]
				},
				{
					"name": "season_entries_season_idx",
					"unique": false,
					"fields": [
						"season_id"
					]
				},
				{
					"name": "season_entries_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "season_groups",
			"comment": "Grupo competitivo de uma temporada+categoria. Alvo 20, mínimo 10, teto 30 (Q104/Q124). A audiência do usuário é o próprio grupo (Q066).",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "season_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "category",
					"type": "SEASON_CATEGORY",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "group_index",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "capacity",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "30",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "season_groups_season_id_category_group_index_key",
					"unique": true,
					"fields": [
						"season_id",
						"category",
						"group_index"
					]
				},
				{
					"name": "season_groups_season_idx",
					"unique": false,
					"fields": [
						"season_id",
						"category"
					]
				}
			]
		},
		{
			"name": "season_ops_log",
			"comment": "Trilha operacional append-only do agendador de temporadas (Q087). detail traz contadores/ids, nunca respostas de aluno ou dados pessoais. Base da observabilidade de formacao/fechamento.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "event",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "season_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "detail",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "{}",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "season_ops_log_created_idx",
					"unique": false,
					"fields": [
						"created_at"
					]
				},
				{
					"name": "season_ops_log_event_idx",
					"unique": false,
					"fields": [
						"event",
						"created_at"
					]
				}
			]
		},
		{
			"name": "seasons",
			"comment": "Temporada competitiva (liga global por XP), janela semanal [starts_at, ends_at) em America/Sao_Paulo. A pontuação é o XP novo elegível (learning_base/course) na janela (Q102). Não reinicia nível/XP vitalício.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "starts_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "ends_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "status",
					"type": "SEASON_STATUS",
					"size": "",
					"isArray": false,
					"default": "scheduled",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "scheduled -> open -> closing -> closed. closing cobre a apuração/formação (alvo de 5 min após a virada, Q141)."
				},
				{
					"name": "closed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "seasons_status_idx",
					"unique": false,
					"fields": [
						"status",
						"starts_at"
					]
				}
			]
		},
		{
			"name": "storage.bucket_lifecycle_states",
			"comment": "",
			"fields": [
				{
					"name": "bucket_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "generation",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "next_run_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "claim_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "claim_until",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "continuation",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_started_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_completed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_success_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_result",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "failure_count",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_error",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "storage.buckets",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "owner",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Field is deprecated, use owner_id instead"
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "public",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "avif_autodetection",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "file_size_limit",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "allowed_mime_types",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "owner_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "type",
					"type": "STORAGE.BUCKETTYPE",
					"size": "",
					"isArray": false,
					"default": "STANDARD",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "versioning_status",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "DISABLED",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "lifecycle_configuration",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "lifecycle_configuration_generation",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "storage.buckets_analytics",
			"comment": "",
			"fields": [
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "type",
					"type": "STORAGE.BUCKETTYPE",
					"size": "",
					"isArray": false,
					"default": "ANALYTICS",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "format",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "ICEBERG",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "deleted_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "storage.buckets_vectors",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "type",
					"type": "STORAGE.BUCKETTYPE",
					"size": "",
					"isArray": false,
					"default": "VECTOR",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "storage.lifecycle_abandoned_artifacts",
			"comment": "",
			"fields": [
				{
					"name": "bucket_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "key",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "version",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "attempted_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "lifecycle_abandoned_artifacts_attempted_at_idx",
					"unique": false,
					"fields": [
						"attempted_at"
					]
				}
			]
		},
		{
			"name": "storage.migrations",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "VARCHAR",
					"size": "100",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "hash",
					"type": "VARCHAR",
					"size": "40",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "executed_at",
					"type": "TIMESTAMP",
					"size": "",
					"isArray": false,
					"default": "CURRENT_TIMESTAMP",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "storage.objects",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bucket_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "owner",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "Field is deprecated, use owner_id instead"
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "last_accessed_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "metadata",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "path_tokens",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "string_to_array(name, '/'::text)",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "version",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "owner_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_metadata",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "archived_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "is_delete_marker",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "is_versioned",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "idx_objects_bucket_id_name",
					"unique": false,
					"fields": [
						"bucket_id",
						"name"
					]
				},
				{
					"name": "name_prefix_search",
					"unique": false,
					"fields": [
						"name"
					]
				},
				{
					"name": "objects_bucket_id_name_version_key",
					"unique": true,
					"fields": [
						"bucket_id",
						"name",
						"version"
					]
				}
			]
		},
		{
			"name": "storage.s3_multipart_uploads",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "in_progress_size",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "upload_signature",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bucket_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "key",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "version",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "owner_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_metadata",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "metadata",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "idx_multipart_uploads_list",
					"unique": false,
					"fields": [
						"bucket_id",
						"key",
						"created_at"
					]
				}
			]
		},
		{
			"name": "storage.s3_multipart_uploads_parts",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "upload_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "size",
					"type": "BIGINT",
					"size": "",
					"isArray": false,
					"default": "0",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "part_number",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bucket_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "key",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "etag",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "owner_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "version",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "idx_multipart_uploads_parts_upload_part",
					"unique": false,
					"fields": [
						"upload_id",
						"part_number"
					]
				}
			]
		},
		{
			"name": "storage.vector_indexes",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "bucket_id",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "data_type",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "dimension",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "distance_metric",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "metadata_configuration",
					"type": "JSONB",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "vector_indexes_name_bucket_id_idx",
					"unique": true,
					"fields": [
						"name",
						"bucket_id"
					]
				}
			]
		},
		{
			"name": "supabase_migrations.schema_migrations",
			"comment": "",
			"fields": [
				{
					"name": "version",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "statements",
					"type": "TEXT",
					"size": "",
					"isArray": true,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "user_medals",
			"comment": "",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "medal_code",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "acquired_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "featured",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "A user may feature at most 3 medals on their profile. Enforced by enforce_max_featured_medals trigger (0012)."
				}
			],
			"indices": [
				{
					"name": "user_medals_user_id_medal_code_key",
					"unique": true,
					"fields": [
						"user_id",
						"medal_code"
					]
				},
				{
					"name": "user_medals_user_idx",
					"unique": false,
					"fields": [
						"user_id"
					]
				}
			]
		},
		{
			"name": "vault.secrets",
			"comment": "Table with encrypted `secret` column for storing sensitive information on disk.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "name",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "description",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "secret",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "key_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "nonce",
					"type": "BYTEA",
					"size": "",
					"isArray": false,
					"default": "vault._crypto_aead_det_noncegen()",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "CURRENT_TIMESTAMP",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "updated_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "CURRENT_TIMESTAMP",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": []
		},
		{
			"name": "xp_credits",
			"comment": "Livro de créditos de XP. A liga soma apenas linhas competitive = true (aprendizagem individual elegível). Bônus de missão/ajustes entram aqui com competitive = false.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "source",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "amount",
					"type": "NUMERIC",
					"size": "12,4",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "competitive",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "attempt_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "answer_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "question_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "room_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "ordinal",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": "n do crédito base/n: ordinal do primeiro acerto entre os primeiros envios da questão no contexto. Nulo em créditos legados e em bônus/ajustes."
				},
				{
					"name": "base_xp",
					"type": "NUMERIC",
					"size": "12,4",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "legacy",
					"type": "BOOLEAN",
					"size": "",
					"isArray": false,
					"default": "false",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "true = marcador da abertura: a questão já havia sido acertada antes desta regra. Não soma saldo nem liga; só impede novo crédito."
				}
			],
			"indices": []
		},
		{
			"name": "xp_events",
			"comment": "Livro append-only de créditos de XP por evento. Fundação das temporadas: permite somar o XP novo elegível (origin=learning_base, context=course) por janela de tempo. Não substitui os contadores correntes profiles.xp_global / room_members.xp_internal; registra como esses contadores foram formados.",
			"fields": [
				{
					"name": "id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "gen_random_uuid()",
					"primary": true,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "user_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "origin",
					"type": "XP_EVENT_ORIGIN",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "Origem do crédito. Só learning_base em contexto course pontua a temporada (Q102); mission_bonus/legacy_opening/adjustment são excluídos."
				},
				{
					"name": "context",
					"type": "XP_EVENT_CONTEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": "course = crédito que soma ao saldo global; room = crédito interno de sala (nunca pontua temporada)."
				},
				{
					"name": "amount",
					"type": "INTEGER",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "attempt_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "course_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "room_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "mission_id",
					"type": "UUID",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": false,
					"notNull": false,
					"increment": false,
					"comment": ""
				},
				{
					"name": "idempotency_key",
					"type": "TEXT",
					"size": "",
					"isArray": false,
					"default": "",
					"primary": false,
					"unique": true,
					"notNull": true,
					"increment": false,
					"comment": "Identidade estável do fato+origem (ex.: xp:attempt:<attempt_id>). UNIQUE: reexecutar a origem não duplica o evento."
				},
				{
					"name": "occurred_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				},
				{
					"name": "created_at",
					"type": "TIMESTAMPTZ",
					"size": "",
					"isArray": false,
					"default": "now()",
					"primary": false,
					"unique": false,
					"notNull": true,
					"increment": false,
					"comment": ""
				}
			],
			"indices": [
				{
					"name": "xp_events_user_occurred_idx",
					"unique": false,
					"fields": [
						"user_id",
						"occurred_at"
					]
				},
				{
					"name": "xp_events_user_origin_context_idx",
					"unique": false,
					"fields": [
						"user_id",
						"origin",
						"context",
						"occurred_at"
					]
				}
			]
		}
	],
	"relationships": [
		{
			"name": "announcements_author_id_fkey",
			"startTableName": "announcements",
			"startFieldNames": [
				"author_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "announcements_room_id_fkey",
			"startTableName": "announcements",
			"startFieldNames": [
				"room_id"
			],
			"endTableName": "rooms",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "answers_attempt_id_fkey",
			"startTableName": "answers",
			"startFieldNames": [
				"attempt_id"
			],
			"endTableName": "attempts",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "answers_question_id_fkey",
			"startTableName": "answers",
			"startFieldNames": [
				"question_id"
			],
			"endTableName": "questions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "attempts_course_id_fkey",
			"startTableName": "attempts",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "attempts_lesson_id_fkey",
			"startTableName": "attempts",
			"startFieldNames": [
				"lesson_id"
			],
			"endTableName": "lessons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "attempts_room_id_fkey",
			"startTableName": "attempts",
			"startFieldNames": [
				"room_id"
			],
			"endTableName": "rooms",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "attempts_user_id_fkey",
			"startTableName": "attempts",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "bucket_lifecycle_states_bucket_id_fkey",
			"startTableName": "storage.bucket_lifecycle_states",
			"startFieldNames": [
				"bucket_id"
			],
			"endTableName": "storage.buckets",
			"endFieldNames": [
				"id"
			],
			"cardinality": "one_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "comments_author_id_fkey",
			"startTableName": "comments",
			"startFieldNames": [
				"author_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "comments_course_id_fkey",
			"startTableName": "comments",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "comments_lesson_id_fkey",
			"startTableName": "comments",
			"startFieldNames": [
				"lesson_id"
			],
			"endTableName": "lessons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "comments_parent_id_fkey",
			"startTableName": "comments",
			"startFieldNames": [
				"parent_id"
			],
			"endTableName": "comments",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "completions_attempt_id_fkey",
			"startTableName": "completions",
			"startFieldNames": [
				"attempt_id"
			],
			"endTableName": "attempts",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "completions_lesson_id_fkey",
			"startTableName": "completions",
			"startFieldNames": [
				"lesson_id"
			],
			"endTableName": "lessons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "completions_room_id_fkey",
			"startTableName": "completions",
			"startFieldNames": [
				"room_id"
			],
			"endTableName": "rooms",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "completions_user_id_fkey",
			"startTableName": "completions",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_items_session_id_fkey",
			"startTableName": "course_review_items",
			"startFieldNames": [
				"session_id"
			],
			"endTableName": "course_review_sessions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_occurrences_user_id_fkey",
			"startTableName": "course_review_occurrences",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "course_review_schedules",
			"endFieldNames": [
				"user_id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_occurrences_xp_event_id_fkey",
			"startTableName": "course_review_occurrences",
			"startFieldNames": [
				"xp_event_id"
			],
			"endTableName": "xp_events",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_reward_session_fk",
			"startTableName": "course_review_occurrences",
			"startFieldNames": [
				"reward_session_id",
				"id"
			],
			"endTableName": "course_review_sessions",
			"endFieldNames": [
				"id",
				"occurrence_id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_schedules_user_id_fkey",
			"startTableName": "course_review_schedules",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "one_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_sessions_occurrence_id_user_id_course_id_fkey",
			"startTableName": "course_review_sessions",
			"startFieldNames": [
				"occurrence_id",
				"user_id",
				"course_id"
			],
			"endTableName": "course_review_occurrences",
			"endFieldNames": [
				"id",
				"user_id",
				"course_id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_sessions_user_id_fkey",
			"startTableName": "course_review_sessions",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "course_review_sessions_xp_event_id_fkey",
			"startTableName": "course_review_sessions",
			"startFieldNames": [
				"xp_event_id"
			],
			"endTableName": "xp_events",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "course_tag_migration_log_course_id_fkey",
			"startTableName": "course_tag_migration_log",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "one_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "courses_creator_id_fkey",
			"startTableName": "courses",
			"startFieldNames": [
				"creator_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "enrollments_course_id_fkey",
			"startTableName": "enrollments",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "enrollments_user_id_fkey",
			"startTableName": "enrollments",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "friendships_addressee_id_fkey",
			"startTableName": "friendships",
			"startFieldNames": [
				"addressee_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "friendships_requester_id_fkey",
			"startTableName": "friendships",
			"startFieldNames": [
				"requester_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "identities_user_id_fkey",
			"startTableName": "auth.identities",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "league_entries_group_id_fkey",
			"startTableName": "league_entries",
			"startFieldNames": [
				"group_id"
			],
			"endTableName": "league_groups",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "league_entries_season_id_fkey",
			"startTableName": "league_entries",
			"startFieldNames": [
				"season_id"
			],
			"endTableName": "league_seasons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "league_entries_user_id_fkey",
			"startTableName": "league_entries",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "league_groups_season_id_fkey",
			"startTableName": "league_groups",
			"startFieldNames": [
				"season_id"
			],
			"endTableName": "league_seasons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "lessons_module_id_fkey",
			"startTableName": "lessons",
			"startFieldNames": [
				"module_id"
			],
			"endTableName": "modules",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mfa_amr_claims_session_id_fkey",
			"startTableName": "auth.mfa_amr_claims",
			"startFieldNames": [
				"session_id"
			],
			"endTableName": "auth.sessions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mfa_challenges_auth_factor_id_fkey",
			"startTableName": "auth.mfa_challenges",
			"startFieldNames": [
				"factor_id"
			],
			"endTableName": "auth.mfa_factors",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mfa_factors_user_id_fkey",
			"startTableName": "auth.mfa_factors",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mfa_recovery_code_sets_mfa_factor_id_fkey",
			"startTableName": "auth.mfa_recovery_code_sets",
			"startFieldNames": [
				"mfa_factor_id"
			],
			"endTableName": "auth.mfa_factors",
			"endFieldNames": [
				"id"
			],
			"cardinality": "one_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mfa_recovery_code_sets_user_id_fkey",
			"startTableName": "auth.mfa_recovery_code_sets",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "one_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mfa_recovery_codes_mfa_recovery_code_set_id_fkey",
			"startTableName": "auth.mfa_recovery_codes",
			"startFieldNames": [
				"mfa_recovery_code_set_id"
			],
			"endTableName": "auth.mfa_recovery_code_sets",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mission_assignments_occurrence_id_fkey",
			"startTableName": "mission_assignments",
			"startFieldNames": [
				"occurrence_id"
			],
			"endTableName": "mission_occurrences",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mission_assignments_user_id_fkey",
			"startTableName": "mission_assignments",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mission_occurrences_course_id_fkey",
			"startTableName": "mission_occurrences",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mission_occurrences_definition_id_fkey",
			"startTableName": "mission_occurrences",
			"startFieldNames": [
				"definition_id"
			],
			"endTableName": "mission_definitions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mission_progress_mission_id_fkey",
			"startTableName": "mission_progress",
			"startFieldNames": [
				"mission_id"
			],
			"endTableName": "missions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "mission_progress_user_id_fkey",
			"startTableName": "mission_progress",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "missions_author_id_fkey",
			"startTableName": "missions",
			"startFieldNames": [
				"author_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "missions_room_id_fkey",
			"startTableName": "missions",
			"startFieldNames": [
				"room_id"
			],
			"endTableName": "rooms",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "modules_course_id_fkey",
			"startTableName": "modules",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "notebook_pages_notebook_id_fkey",
			"startTableName": "notebook_pages",
			"startFieldNames": [
				"notebook_id"
			],
			"endTableName": "notebooks",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "notebooks_user_id_fkey",
			"startTableName": "notebooks",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "notifications_recipient_id_fkey",
			"startTableName": "notifications",
			"startFieldNames": [
				"recipient_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "oauth_authorizations_client_id_fkey",
			"startTableName": "auth.oauth_authorizations",
			"startFieldNames": [
				"client_id"
			],
			"endTableName": "auth.oauth_clients",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "oauth_authorizations_user_id_fkey",
			"startTableName": "auth.oauth_authorizations",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "oauth_consents_client_id_fkey",
			"startTableName": "auth.oauth_consents",
			"startFieldNames": [
				"client_id"
			],
			"endTableName": "auth.oauth_clients",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "oauth_consents_user_id_fkey",
			"startTableName": "auth.oauth_consents",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "objects_bucketId_fkey",
			"startTableName": "storage.objects",
			"startFieldNames": [
				"bucket_id"
			],
			"endTableName": "storage.buckets",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "one_time_tokens_user_id_fkey",
			"startTableName": "auth.one_time_tokens",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "profiles_id_fkey",
			"startTableName": "profiles",
			"startFieldNames": [
				"id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "one_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "questions_lesson_id_fkey",
			"startTableName": "questions",
			"startFieldNames": [
				"lesson_id"
			],
			"endTableName": "lessons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "refresh_tokens_session_id_fkey",
			"startTableName": "auth.refresh_tokens",
			"startFieldNames": [
				"session_id"
			],
			"endTableName": "auth.sessions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "reviews_course_id_fkey",
			"startTableName": "reviews",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "reviews_user_id_fkey",
			"startTableName": "reviews",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "room_members_room_id_fkey",
			"startTableName": "room_members",
			"startFieldNames": [
				"room_id"
			],
			"endTableName": "rooms",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "room_members_user_id_fkey",
			"startTableName": "room_members",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "rooms_course_id_fkey",
			"startTableName": "rooms",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "rooms_educator_id_fkey",
			"startTableName": "rooms",
			"startFieldNames": [
				"educator_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "s3_multipart_uploads_bucket_id_fkey",
			"startTableName": "storage.s3_multipart_uploads",
			"startFieldNames": [
				"bucket_id"
			],
			"endTableName": "storage.buckets",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "s3_multipart_uploads_parts_bucket_id_fkey",
			"startTableName": "storage.s3_multipart_uploads_parts",
			"startFieldNames": [
				"bucket_id"
			],
			"endTableName": "storage.buckets",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "s3_multipart_uploads_parts_upload_id_fkey",
			"startTableName": "storage.s3_multipart_uploads_parts",
			"startFieldNames": [
				"upload_id"
			],
			"endTableName": "storage.s3_multipart_uploads",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "saml_providers_sso_provider_id_fkey",
			"startTableName": "auth.saml_providers",
			"startFieldNames": [
				"sso_provider_id"
			],
			"endTableName": "auth.sso_providers",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "saml_relay_states_flow_state_id_fkey",
			"startTableName": "auth.saml_relay_states",
			"startFieldNames": [
				"flow_state_id"
			],
			"endTableName": "auth.flow_state",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "saml_relay_states_sso_provider_id_fkey",
			"startTableName": "auth.saml_relay_states",
			"startFieldNames": [
				"sso_provider_id"
			],
			"endTableName": "auth.sso_providers",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "scim_tokens_sso_provider_id_fkey",
			"startTableName": "auth.scim_tokens",
			"startFieldNames": [
				"sso_provider_id"
			],
			"endTableName": "auth.sso_providers",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "scim_users_sso_provider_id_fkey",
			"startTableName": "auth.scim_users",
			"startFieldNames": [
				"sso_provider_id"
			],
			"endTableName": "auth.sso_providers",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "scim_users_user_id_fkey",
			"startTableName": "auth.scim_users",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "season_entries_group_id_fkey",
			"startTableName": "season_entries",
			"startFieldNames": [
				"group_id"
			],
			"endTableName": "season_groups",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "season_entries_season_id_fkey",
			"startTableName": "season_entries",
			"startFieldNames": [
				"season_id"
			],
			"endTableName": "seasons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "season_entries_user_id_fkey",
			"startTableName": "season_entries",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "season_groups_season_id_fkey",
			"startTableName": "season_groups",
			"startFieldNames": [
				"season_id"
			],
			"endTableName": "seasons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "season_ops_log_season_id_fkey",
			"startTableName": "season_ops_log",
			"startFieldNames": [
				"season_id"
			],
			"endTableName": "seasons",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "sessions_oauth_client_id_fkey",
			"startTableName": "auth.sessions",
			"startFieldNames": [
				"oauth_client_id"
			],
			"endTableName": "auth.oauth_clients",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "sessions_user_id_fkey",
			"startTableName": "auth.sessions",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "sso_domains_sso_provider_id_fkey",
			"startTableName": "auth.sso_domains",
			"startFieldNames": [
				"sso_provider_id"
			],
			"endTableName": "auth.sso_providers",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "user_medals_medal_code_fkey",
			"startTableName": "user_medals",
			"startFieldNames": [
				"medal_code"
			],
			"endTableName": "medals",
			"endFieldNames": [
				"code"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "user_medals_user_id_fkey",
			"startTableName": "user_medals",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "vector_indexes_bucket_id_fkey",
			"startTableName": "storage.vector_indexes",
			"startFieldNames": [
				"bucket_id"
			],
			"endTableName": "storage.buckets_vectors",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "No action",
			"updateConstraint": "No action"
		},
		{
			"name": "webauthn_challenges_user_id_fkey",
			"startTableName": "auth.webauthn_challenges",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "webauthn_credentials_user_id_fkey",
			"startTableName": "auth.webauthn_credentials",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "auth.users",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_credits_answer_id_fkey",
			"startTableName": "xp_credits",
			"startFieldNames": [
				"answer_id"
			],
			"endTableName": "answers",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_credits_attempt_id_fkey",
			"startTableName": "xp_credits",
			"startFieldNames": [
				"attempt_id"
			],
			"endTableName": "attempts",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_credits_course_id_fkey",
			"startTableName": "xp_credits",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_credits_question_id_fkey",
			"startTableName": "xp_credits",
			"startFieldNames": [
				"question_id"
			],
			"endTableName": "questions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_credits_room_id_fkey",
			"startTableName": "xp_credits",
			"startFieldNames": [
				"room_id"
			],
			"endTableName": "rooms",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_credits_user_id_fkey",
			"startTableName": "xp_credits",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_events_attempt_id_fkey",
			"startTableName": "xp_events",
			"startFieldNames": [
				"attempt_id"
			],
			"endTableName": "attempts",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_events_course_id_fkey",
			"startTableName": "xp_events",
			"startFieldNames": [
				"course_id"
			],
			"endTableName": "courses",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_events_mission_id_fkey",
			"startTableName": "xp_events",
			"startFieldNames": [
				"mission_id"
			],
			"endTableName": "missions",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_events_room_id_fkey",
			"startTableName": "xp_events",
			"startFieldNames": [
				"room_id"
			],
			"endTableName": "rooms",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Set null",
			"updateConstraint": "No action"
		},
		{
			"name": "xp_events_user_id_fkey",
			"startTableName": "xp_events",
			"startFieldNames": [
				"user_id"
			],
			"endTableName": "profiles",
			"endFieldNames": [
				"id"
			],
			"cardinality": "many_to_one",
			"deleteConstraint": "Cascade",
			"updateConstraint": "No action"
		}
	],
	"enums": [
		{
			"name": "auth.aal_level",
			"values": [
				"aal1",
				"aal2",
				"aal3"
			]
		},
		{
			"name": "account_status",
			"values": [
				"active",
				"deactivated"
			]
		},
		{
			"name": "realtime.action",
			"values": [
				"INSERT",
				"UPDATE",
				"DELETE",
				"TRUNCATE",
				"ERROR"
			]
		},
		{
			"name": "storage.buckettype",
			"values": [
				"STANDARD",
				"ANALYTICS",
				"VECTOR"
			]
		},
		{
			"name": "auth.code_challenge_method",
			"values": [
				"s256",
				"plain"
			]
		},
		{
			"name": "content_status",
			"values": [
				"draft",
				"published",
				"archived"
			]
		},
		{
			"name": "course_status",
			"values": [
				"draft",
				"published"
			]
		},
		{
			"name": "course_visibility",
			"values": [
				"public",
				"private"
			]
		},
		{
			"name": "enrollment_status",
			"values": [
				"active",
				"completed",
				"dropped"
			]
		},
		{
			"name": "realtime.equality_op",
			"values": [
				"eq",
				"neq",
				"lt",
				"lte",
				"gt",
				"gte",
				"in",
				"like",
				"ilike",
				"is",
				"match",
				"imatch",
				"isdistinct"
			]
		},
		{
			"name": "auth.factor_status",
			"values": [
				"unverified",
				"verified"
			]
		},
		{
			"name": "auth.factor_type",
			"values": [
				"totp",
				"webauthn",
				"phone",
				"recovery_code"
			]
		},
		{
			"name": "friendship_status",
			"values": [
				"pending",
				"accepted",
				"declined",
				"cancelled"
			]
		},
		{
			"name": "mission_objective",
			"values": [
				"complete_lessons",
				"correct_questions",
				"complete_executions",
				"study_days"
			]
		},
		{
			"name": "mission_scope",
			"values": [
				"global_daily",
				"global_weekly",
				"course_daily"
			]
		},
		{
			"name": "notification_type",
			"values": [
				"atualizacao_curso",
				"pedido_amizade",
				"convite_sala",
				"missao",
				"lembrete_estudo",
				"revisao_curso"
			]
		},
		{
			"name": "auth.oauth_authorization_status",
			"values": [
				"pending",
				"approved",
				"denied",
				"expired"
			]
		},
		{
			"name": "auth.oauth_client_type",
			"values": [
				"public",
				"confidential"
			]
		},
		{
			"name": "auth.oauth_registration_type",
			"values": [
				"dynamic",
				"manual"
			]
		},
		{
			"name": "auth.oauth_response_type",
			"values": [
				"code"
			]
		},
		{
			"name": "auth.one_time_token_type",
			"values": [
				"confirmation_token",
				"reauthentication_token",
				"recovery_token",
				"email_change_token_new",
				"email_change_token_current",
				"phone_change_token"
			]
		},
		{
			"name": "question_type",
			"values": [
				"match",
				"multiple_choice",
				"fill_blank",
				"sum_alternatives"
			]
		},
		{
			"name": "net.request_status",
			"values": [
				"PENDING",
				"SUCCESS",
				"ERROR"
			]
		},
		{
			"name": "room_member_status",
			"values": [
				"active",
				"removed"
			]
		},
		{
			"name": "season_category",
			"values": [
				"bronze",
				"silver",
				"gold",
				"platinum",
				"diamond",
				"master",
				"legendary"
			]
		},
		{
			"name": "season_status",
			"values": [
				"scheduled",
				"open",
				"closing",
				"closed"
			]
		},
		{
			"name": "user_role",
			"values": [
				"student",
				"educator",
				"admin"
			]
		},
		{
			"name": "xp_event_context",
			"values": [
				"course",
				"room"
			]
		},
		{
			"name": "xp_event_origin",
			"values": [
				"learning_base",
				"mission_bonus",
				"legacy_opening",
				"adjustment",
				"review_bonus"
			]
		}
	],
	"skipped": {
		"views": 6,
		"indexes": 37,
		"checks": 123
	}
}
